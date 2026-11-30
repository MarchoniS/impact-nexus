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
    public function submit(string $orgId, int $actor, string $key, string $name, array $targets, ?string $snapshotId = null, ?string $description = null, bool $ordered = false): string
    {
        if (! $ordered) {
            sort($targets, SORT_STRING);
        }
        $events = $ordered
            ? array_map(fn (string $id): array => ['action' => 'set_unavailable', 'entity_ids' => [$id]], $targets)
            : [['action' => 'set_unavailable', 'entity_ids' => $targets]];
        $scenario = ['schema_version' => '1.0', 'name' => $name, 'events' => $events];
        $normalized = $this->normalized($scenario);
        $submission = ['actor' => $actor, 'scenario_revision' => 0, 'scenario' => $ordered ? $scenario : $normalized];
        if ($snapshotId !== null || $description !== null) {
            $submission += ['snapshot_id' => $snapshotId, 'description' => $description];
        }
        $submissionHash = CanonicalJson::hash($submission);
        $definition = CanonicalJson::encode($description === null ? $scenario : $scenario + ['description' => $description]);

        [$id, $created] = DB::transaction(function () use ($orgId, $actor, $key, $snapshotId, $definition, $submissionHash, $targets, $name): array {
            $organization = DB::table('organizations')->where('id', $orgId)->lockForUpdate()->firstOrFail();
            $this->authorize($orgId, $actor);

            $existing = $this->runs($orgId)->where('idempotency_key', $key)
                ->select('id')->selectRaw("encode(request_hash, 'hex') as hash")->first();
            if ($existing !== null) {
                abort_unless(hash_equals($existing->hash, $submissionHash), 409);

                return [$existing->id, false];
            }

            $version = config()->string('nexus.engine.version');
            $snapshot = $snapshotId ?? $this->snapshots->capture($orgId, $organization->graph_revision, $version);
            $graph = json_decode($this->snapshots->forRun($orgId, $snapshot)->payload, true, flags: JSON_THROW_ON_ERROR);
            if ($graph['engine_compatibility'] !== $version) {
                throw ValidationException::withMessages(['snapshot_id' => 'Select a snapshot compatible with the current engine version.']);
            }
            $running = array_column(array_filter($graph['entities'], fn (array $node): bool => $node['state'] === 'running'), 'id');
            $valid = count(array_intersect($running, $targets));
            if ($valid !== count($targets)) {
                throw ValidationException::withMessages(['targets' => 'Select running entities from this snapshot.']);
            }

            $scenarioId = (string) Str::uuid();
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
        unset($scenario['description']);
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
                    'engine_version' => $run->engine_version, 'snapshot_hash' => $snapshot->hash, 'scenario' => self::normalized($scenario),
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
    public static function normalized(array $scenario): array
    {
        $targets = self::canonicalTargets($scenario);
        $scenario['events'] = array_map(
            fn (string $target): array => ['action' => 'set_unavailable', 'entity_ids' => [$target]],
            $targets,
        );

        return $scenario;
    }

    /**
     * @param  array<string, mixed>  $scenario
     * @return list<string>
     */
    public static function canonicalTargets(array $scenario): array
    {
        $targets = array_merge(...array_column($scenario['events'], 'entity_ids'));
        sort($targets, SORT_STRING);

        return $targets;
    }
}
