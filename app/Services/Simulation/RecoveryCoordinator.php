<?php

namespace App\Services\Simulation;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use stdClass;

class RecoveryCoordinator
{
    public function __construct(private SnapshotStore $snapshots, private EngineClient $engine, private ResultContract $contract) {}

    public function completedRuns(string $orgId): Builder
    {
        return DB::table('simulation_runs as run')->where('run.org_id', $orgId)
            ->where('run.state', 'completed')
            ->join('simulation_results as result', fn ($join) => $join->on('result.org_id', '=', 'run.org_id')->on('result.run_id', '=', 'run.id'));
    }

    public function plans(string $orgId, string $runId): Builder
    {
        return DB::table('recovery_plans')->where('org_id', $orgId)->where('run_id', $runId);
    }

    /** @param list<array{action_id: string, quantity: int}> $requested */
    public function submit(string $orgId, int $actor, string $runId, string $key, string $label, array $requested, ?int $budget): void
    {
        $run = $this->completedRuns($orgId)->where('run.id', $runId)
            ->firstOrFail(['run.snapshot_id', 'run.frozen_scenario', 'run.engine_version', 'result.payload']);
        $snapshot = $this->snapshots->forRun($orgId, $run->snapshot_id);
        $content = json_decode($snapshot->payload, flags: JSON_THROW_ON_ERROR);
        abort_unless($content instanceof stdClass && hash_equals($snapshot->hash, CanonicalJson::hash($content)), 409);
        abort_unless($run->engine_version === config()->string('nexus.engine.version'), 409);
        $catalogue = array_column($content->rule->recovery_catalog, null, 'action_id');
        $actions = [];
        foreach ($requested as $entry) {
            $option = $catalogue[$entry['action_id']] ?? null;
            if ($option === null || $entry['quantity'] < $option->min_quantity || $entry['quantity'] > $option->max_quantity) {
                throw ValidationException::withMessages(['actions' => 'Choose a catalogued action and a quantity within its range.']);
            }
            $action = ['action_id' => $option->action_id, 'action' => $option->action,
                'provider_id' => $option->provider_id, 'quantity' => $entry['quantity']];
            if ($option->action === 'reserve_allocation') {
                $action['dependent_id'] = $option->dependent_id;
            }
            $actions[$option->action_id] = $action;
        }
        ksort($actions, SORT_STRING);
        $actions = array_values($actions);
        $requestHash = CanonicalJson::hash(['run_id' => $runId, 'label' => $label, 'actions' => $actions, 'budget_minor' => $budget]);
        $id = DB::transaction(function () use ($orgId, $actor, $runId, $key, $label, $budget, $actions, $requestHash): string {
            DB::table('organizations')->where('id', $orgId)->lockForUpdate()->firstOrFail();
            $this->authorize($orgId, $actor);
            $existing = DB::table('recovery_plans')->where('org_id', $orgId)->where('idempotency_key', $key)
                ->select(['id', 'created_by'])->selectRaw("encode(request_hash, 'hex') as hash")->first();
            if ($existing !== null) {
                abort_unless($existing->created_by === $actor && hash_equals($existing->hash, $requestHash), 409);

                return $existing->id;
            }
            $id = (string) Str::uuid();
            DB::table('recovery_plans')->insert(['id' => $id, 'org_id' => $orgId, 'run_id' => $runId, 'created_by' => $actor,
                'label' => $label, 'idempotency_key' => $key, 'request_hash' => '\x'.$requestHash,
                'actions' => CanonicalJson::encode($actions), 'budget_minor' => $budget]);

            return $id;
        });

        $query = $this->plans($orgId, $runId)->where('id', $id)->where('created_by', $actor);
        $token = (string) Str::uuid();
        $lease = (clone $query)->where('attempt', '<', 3)->where(fn (Builder $q) => $q->where('state', 'pending')
            ->orWhere(fn (Builder $r) => $r->where('state', 'running')->where('lease_until', '<=', now())));
        if ($lease->increment('attempt', 1, ['state' => 'running', 'lease_token' => $token, 'lease_until' => now()->addSeconds(8)]) !== 1) {
            return;
        }

        $scenario = json_decode($run->frozen_scenario, true, flags: JSON_THROW_ON_ERROR);
        unset($scenario['description']);
        $fingerprint = ['engine_version' => $run->engine_version, 'snapshot_hash' => $snapshot->hash,
            'scenario' => RunCoordinator::normalized($scenario), 'actions' => $actions, 'budget_minor' => $budget];
        $payload = ['schema_version' => '1.0', 'request_id' => (string) Str::uuid(), 'expected_engine_version' => $run->engine_version,
            'budget_ms' => 3000, 'run_id' => $runId, 'candidate_id' => $id, 'scenario' => $scenario,
            'snapshot' => ['snapshot_id' => $snapshot->id, 'content_hash' => $snapshot->hash, 'content' => $content],
            'actions' => $actions, 'budget_minor' => $budget, 'input_hash' => CanonicalJson::hash($fingerprint)];
        $result = null;
        $error = null;
        try {
            $result = $this->engine->recover($payload, $this->contract, json_decode($run->payload, flags: JSON_THROW_ON_ERROR));
        } catch (EngineFailure $failure) {
            $error = $failure->reason;
        }
        $material = $result === null ? null : (array) $result;
        if ($material !== null) {
            unset($material['candidate_id']);
            $material['evaluation'] = $result->evaluation->result_hash ?? null;
        }
        $resultHash = $material === null ? null : '\x'.CanonicalJson::hash($material);

        DB::transaction(function () use ($orgId, $actor, $query, $token, $result, $resultHash, $error): void {
            $this->authorize($orgId, $actor);
            $owned = (clone $query)->where('state', 'running')->where('lease_token', $token);
            if ((clone $owned)->where('lease_until', '>', now())->lockForUpdate()->first() === null) {
                return;
            }
            $owned->update(['state' => $result === null ? 'failed' : 'completed', 'finished_at' => now(),
                'lease_token' => null, 'lease_until' => null, 'error_code' => $error,
                'feasibility' => $result->feasibility ?? null, 'cost_minor' => $result->cost_minor ?? null,
                'result' => $result === null ? null : CanonicalJson::encode($result),
                'result_hash' => $resultHash]);
        });
    }

    private function authorize(string $orgId, int $actor): void
    {
        abort_unless(DB::table('organization_users')->where('org_id', $orgId)->where('user_id', $actor)->where('role', 'owner')->exists(), 404);
    }
}
