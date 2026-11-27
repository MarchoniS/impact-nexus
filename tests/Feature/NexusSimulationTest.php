<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use App\Services\Simulation\CanonicalJson;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NexusSimulationTest extends TestCase
{
    use RefreshDatabase;

    public function test_run_persists_frozen_inputs_and_a_validated_result_and_replays_idempotently(): void
    {
        [$org, $server] = $this->workspace('north-school');
        $this->fakeCompletedEngine();
        $submission = $this->submission($server);
        $route = route('organizations.simulations.store', $org);
        $runUrl = $this->post($route, $submission)->assertRedirect()->headers->get('Location');
        $this->get($runUrl)->assertInertia(fn (Assert $page) => $page
            ->component('organizations/simulations')->has('history', 1)
            ->where('selected.state', 'completed')
            ->where('selected.labels.'.$server, 'Primary server')
            ->where('selected.result.outcome.entities.0.state', 'unavailable'));

        $this->assertDatabaseHas('entities', ['id' => $server, 'state' => 'running']);
        $snapshot = DB::table('snapshots')->firstOrFail();
        $this->post(route('organizations.graph.entity', $org), [
            'id' => $server, ...$this->entityData($org, 'Renamed server'),
        ])->assertSessionHasNoErrors();
        $this->post($route, $submission)->assertRedirect($runUrl);
        $this->post($route, [...$submission, 'name' => 'Different'])->assertConflict();
        $this->get($runUrl)->assertInertia(fn (Assert $page) => $page
            ->where('selected.labels.'.$server, 'Primary server')->etc());

        $this->assertDatabaseCount('snapshots', 1);
        $this->assertDatabaseCount('simulation_runs', 1);
        $this->assertDatabaseCount('simulation_results', 1);
        $this->assertSame($snapshot->payload, DB::table('snapshots')->value('payload'));
        Http::assertSentCount(1);

        $newUrl = $this->post($route, $this->submission($server))->assertRedirect()->headers->get('Location');
        $this->assertNotSame($runUrl, $newUrl);
        $this->get($newUrl)->assertInertia(fn (Assert $page) => $page
            ->where('selected.labels.'.$server, 'Renamed server')->etc());
        $this->assertDatabaseCount('snapshots', 2);
    }

    public function test_database_blocks_snapshot_and_terminal_run_mutation(): void
    {
        [$org, $server] = $this->workspace('north-school');
        $this->fakeCompletedEngine();
        $this->post(route('organizations.simulations.store', $org), $this->submission($server))->assertRedirect();

        foreach ([
            fn () => DB::table('snapshots')->update(['graph_revision' => 999]),
            fn () => DB::table('simulation_results')->delete(),
            fn () => DB::table('simulation_runs')->update(['state' => 'pending']),
        ] as $mutate) {
            try {
                DB::transaction($mutate);
                $this->fail('PostgreSQL accepted a mutation of frozen simulation data.');
            } catch (QueryException $exception) {
                $this->assertSame('23514', (string) $exception->getCode());
            }
        }
    }

    public function test_cross_tenant_requests_and_unsupported_events_never_reach_the_engine(): void
    {
        [$other, $foreign] = $this->workspace('south-school');
        $this->fakeCompletedEngine();
        $this->post(route('organizations.simulations.store', $other), $this->submission($foreign))->assertRedirect();
        $foreignRun = DB::table('simulation_runs')->value('id');

        [$org, $server] = $this->workspace('north-school');
        $this->get(route('organizations.simulations', $other))->assertNotFound();
        $this->get(route('organizations.simulations', ['organization' => $org, 'run' => $foreignRun]))->assertNotFound();
        $this->post(route('organizations.simulations.retry', ['organization' => $org, 'run' => $foreignRun]))->assertNotFound();
        $this->post(route('organizations.simulations.store', $org), $this->submission($foreign))->assertSessionHasErrors('targets');
        $this->post(route('organizations.simulations.store', $org), [
            ...$this->submission($server), 'action' => 'increase_capacity',
        ])->assertSessionHasErrors('action');
        Http::assertSentCount(1);
    }

    public function test_malformed_engine_results_persist_as_failed_without_a_result(): void
    {
        [$org, $server] = $this->workspace('north-school');
        $this->configureEngine();
        Http::fake(['*/v1/simulate' => Http::response(['status' => 'completed'], 200, ['Content-Type' => 'application/json'])]);
        $url = $this->post(route('organizations.simulations.store', $org), $this->submission($server))
            ->assertRedirect()->headers->get('Location');
        $this->get($url)->assertInertia(fn (Assert $page) => $page
            ->where('selected.state', 'failed')->where('selected.error', 'invalid_response')
            ->where('selected.result', null)->etc());
        $this->assertDatabaseEmpty('simulation_results');
    }

    public function test_expired_lease_cannot_finalize_and_explicit_retry_uses_frozen_inputs(): void
    {
        [$org, $server] = $this->workspace('north-school');
        $this->fakeCompletedEngine(expireFirstAttempt: true);
        $url = $this->post(route('organizations.simulations.store', $org), $this->submission($server))
            ->assertRedirect()->headers->get('Location');
        $run = DB::table('simulation_runs')->firstOrFail();
        $this->assertSame('running', $run->state);
        $this->assertDatabaseEmpty('simulation_results');

        $retry = route('organizations.simulations.retry', ['organization' => $org, 'run' => $run->id]);
        $this->post($retry)->assertRedirect($url);
        $this->post($retry)->assertRedirect($url);
        $this->assertDatabaseHas('simulation_runs', ['id' => $run->id, 'state' => 'completed', 'attempt' => 2]);
        $this->assertDatabaseCount('snapshots', 1);
        $this->assertDatabaseCount('simulation_results', 1);
        Http::assertSentCount(2);
    }

    public function test_engine_connection_failure_preserves_the_run_without_a_result(): void
    {
        [$org, $server] = $this->workspace('north-school');
        $this->configureEngine();
        Http::fake(['*/v1/simulate' => Http::failedConnection()]);

        $this->post(route('organizations.simulations.store', $org), $this->submission($server))->assertRedirect();
        $this->assertDatabaseHas('simulation_runs', ['org_id' => $org->id, 'state' => 'failed', 'error_code' => 'engine_unavailable']);
        $this->assertDatabaseCount('snapshots', 1);
        $this->assertDatabaseEmpty('simulation_results');
    }

    private function workspace(string $slug): array
    {
        $this->actingAs(User::factory()->create());
        $this->post(route('organizations.store'), ['name' => $slug, 'slug' => $slug])->assertSessionHasNoErrors();
        $org = Organization::query()->where('slug', $slug)->firstOrFail();
        $this->post(route('organizations.graph.catalog', $org))->assertSessionHasNoErrors();
        $this->post(route('organizations.graph.entity', $org), $this->entityData($org, 'Primary server'))->assertSessionHasNoErrors();

        return [$org, DB::table('entities')->where('org_id', $org->id)->value('id')];
    }

    private function entityData(Organization $org, string $label): array
    {
        return [
            'entity_type_id' => DB::table('entity_types')->where('org_id', $org->id)->where('code', 'server')->value('id'),
            'code' => 'primary', 'label' => $label, 'state' => 'running', 'criticality' => 1, 'attributes' => [],
        ];
    }

    private function submission(string $target): array
    {
        return ['name' => 'Primary server outage', 'action' => 'set_unavailable',
            'targets' => [$target], 'idempotency_key' => (string) Str::uuid()];
    }

    private function configureEngine(): void
    {
        config(['nexus.engine.url' => 'http://test-engine.invalid', 'nexus.engine.token' => str_repeat('a', 32)]);
        Http::preventStrayRequests();
    }

    private function fakeCompletedEngine(bool $expireFirstAttempt = false): void
    {
        $this->configureEngine();
        Http::fake(['*/v1/simulate' => function (Request $request) use ($expireFirstAttempt) {
            $this->assertTrue($request->hasHeader('Authorization', 'Bearer '.str_repeat('a', 32)));
            $body = json_decode($request->body(), flags: JSON_THROW_ON_ERROR);
            if ($expireFirstAttempt && DB::table('simulation_runs')->where('id', $body->run_id)->value('attempt') === 1) {
                $this->travel(9)->seconds();
            }
            $this->assertSame($body->snapshot->content_hash, CanonicalJson::hash($body->snapshot->content));
            $id = $body->scenario->events[0]->entity_ids[0];
            $base = ['entity_id' => $id, 'state' => 'running', 'demand' => null, 'served' => null, 'shortage' => null, 'unit' => null];
            $outcome = [...$base, 'state' => 'unavailable'];
            $metrics = ['pools' => [], 'dependency_evaluations' => [], 'allocations' => [], 'constraint_violations' => []];
            $material = [
                'schema_version' => '1.0', 'engine_version' => $body->expected_engine_version, 'input_hash' => $body->input_hash, 'status' => 'completed',
                'baseline' => [...$metrics, 'entities' => [$base]], 'outcome' => [...$metrics, 'entities' => [$outcome]],
                'direct_impacts' => [[
                    'entity_id' => $id, 'before' => $base, 'after' => $outcome, 'event_refs' => ['1:'.$id],
                    'causes' => [['kind' => 'intrinsic', 'group_id' => null, 'provider_ids' => [], 'evidence_refs' => []]],
                    'consequence' => ['state_change' => true, 'served_delta' => null, 'shortage_delta' => null, 'unit' => null],
                    'paths' => [], 'paths_truncated' => false,
                ]],
                'indirect_impacts' => [], 'assumptions' => [], 'warnings' => [],
            ];

            return Http::response([
                ...$material, 'result_hash' => CanonicalJson::hash($material), 'run_id' => $body->run_id,
                'snapshot_id' => $body->snapshot->snapshot_id, 'recovery_alternatives' => [],
                'execution' => ['request_id' => $body->request_id, 'duration_ms' => 2],
            ], 200, ['Content-Type' => 'application/json']);
        }]);
    }
}
