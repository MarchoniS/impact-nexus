<?php

namespace App\Services\Simulation;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RunCoordinator
{
    public function __construct(
        private SnapshotStore $snapshots,
        private EngineClient $engine,
        private ResultContract $contract,
    ) {}

    /** @param list<string> $targets */
    public function submit(string $orgId, int $actor, string $key, string $name, array $targets): string
    {
        sort($targets, SORT_STRING);
        $scenario = ['schema_version' => '1.0', 'name' => $name, 'events' => [['action' => 'set_unavailable', 'entity_ids' => $targets]]];
        $normalized = $this->normalized($scenario);
        $submissionHash = CanonicalJson::hash(['actor' => $actor, 'scenario_revision' => 0, 'scenario' => $normalized]);

        [$id, $created] = DB::transaction(function () use ($orgId, $actor, $key, $scenario, $submissionHash, $targets, $name): array {
            $organization = DB::table('organizations')->where('id', $orgId)->lockForUpdate()->firstOrFail();
            $this->authorize($orgId, $actor);

            $existing = $this->runs($orgId)->where('idempotency_key', $key)
                ->select('id')->selectRaw("encode(request_hash, 'hex') as hash")->first();
            if ($existing !== null) {
                abort_unless(hash_equals($existing->hash, $submissionHash), 409);

                return [$existing->id, false];
            }

            $valid = DB::table('entities')->where('org_id', $orgId)->where('state', 'running')->whereIn('id', $targets)->count();
            if ($valid !== count($targets)) {
                throw ValidationException::withMessages(['targets' => 'Select currently running entities from this organisation.']);
            }

            $version = config()->string('nexus.engine.version');
            $snapshot = $this->snapshots->capture($orgId, $organization->graph_revision, $version);
            $scenarioId = (string) Str::uuid();
            $definition = CanonicalJson::encode($scenario);
            DB::table('scenarios')->insert([
                'id' => $scenarioId, 'org_id' => $orgId, 'created_by' => $actor, 'name' => $name, 'definition' => $definition,
            ]);
            $id = (string) Str::uuid();
            $this->runs($orgId)->insert([
                'id' => $id, 'org_id' => $orgId, 'snapshot_id' => $snapshot, 'scenario_id' => $scenarioId, 'created_by' => $actor,
                'idempotency_key' => $key, 'request_hash' => '\x'.$submissionHash, 'frozen_scenario' => $definition, 'engine_version' => $version,
            ]);

            return [$id, true];
        });

        if ($created) {
            $this->execute($orgId, $actor, $id);
        }

        return $id;
    }

    public function execute(string $orgId, int $actor, string $runId): void
    {
        $this->authorize($orgId, $actor);
        $query = $this->runs($orgId)->where('id', $runId)->where('created_by', $actor);
        $run = (clone $query)->firstOrFail();
        $token = (string) Str::uuid();
        $lease = (clone $query)->where('attempt', '<', 3)->where(function (Builder $q): void {
            $q->where('state', 'pending')->orWhere(fn (Builder $r) => $r->where('state', 'running')->where('lease_until', '<=', now()));
        });
        if ($lease->increment('attempt', 1, ['state' => 'running', 'lease_token' => $token, 'lease_until' => now()->addSeconds(8)]) !== 1) {
            return;
        }

        $snapshot = $this->snapshots->forRun($orgId, $run->snapshot_id);
        $content = json_decode($snapshot->payload, flags: JSON_THROW_ON_ERROR);
        $scenario = json_decode($run->frozen_scenario, true, flags: JSON_THROW_ON_ERROR);
        $error = null;
        $result = null;
        try {
            if (! hash_equals($snapshot->hash, CanonicalJson::hash($content))) {
                throw new EngineFailure('invalid_snapshot');
            }
            $payload = [
                'schema_version' => '1.0', 'request_id' => (string) Str::uuid(),
                'expected_engine_version' => $run->engine_version, 'budget_ms' => 3000,
                'run_id' => $runId,
                'snapshot' => ['snapshot_id' => $snapshot->id, 'content_hash' => $snapshot->hash, 'content' => $content],
                'scenario' => $scenario,
                'input_hash' => CanonicalJson::hash([
                    'engine_version' => $run->engine_version, 'snapshot_hash' => $snapshot->hash, 'scenario' => $this->normalized($scenario),
                ]),
            ];
            $result = $this->engine->simulate($payload, $this->contract);
        } catch (EngineFailure $failure) {
            $error = $failure->reason;
        }

        DB::transaction(function () use ($orgId, $actor, $runId, $token, $result, $error, $query): void {
            $this->authorize($orgId, $actor);
            $owned = (clone $query)->where('state', 'running')->where('lease_token', $token)->where('lease_until', '>', now());
            if ((clone $owned)->lockForUpdate()->first() === null) {
                return;
            }
            if ($result !== null) {
                DB::table('simulation_results')->insert([
                    'org_id' => $orgId, 'run_id' => $runId, 'schema_version' => $result->schema_version,
                    'result_hash' => '\x'.$result->result_hash, 'payload' => CanonicalJson::encode($result),
                ]);
            }
            // The lease was checked under the row lock. Finish atomically even if writing the result crosses its deadline.
            $query->where('state', 'running')->where('lease_token', $token)->update([
                'state' => $result === null ? 'failed' : 'completed', 'finished_at' => now(),
                'error_code' => $error, 'lease_token' => null, 'lease_until' => null,
            ]);
        });
    }

    public function runs(string $orgId): Builder
    {
        return DB::table('simulation_runs')->where('simulation_runs.org_id', $orgId);
    }

    private function authorize(string $orgId, int $actor): void
    {
        abort_unless(DB::table('organization_users')->where('org_id', $orgId)->where('user_id', $actor)->where('role', 'owner')->exists(), 404);
    }

    /**
     * @param  array<string, mixed>  $scenario
     * @return array<string, mixed>
     */
    private function normalized(array $scenario): array
    {
        $scenario['events'] = array_map(
            fn (string $target): array => ['action' => 'set_unavailable', 'entity_ids' => [$target]],
            $scenario['events'][0]['entity_ids'],
        );

        return $scenario;
    }
}
