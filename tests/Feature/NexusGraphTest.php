<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NexusGraphTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_edit_typed_nodes_and_edges_and_browse_the_graph(): void
    {
        $org = $this->workspace('north-school');
        $provider = $this->entity($org, 'teacher', 'teacher', ['capacity' => 8, 'unit' => 'periods-per-week', 'attributes' => ['qualifications' => ['maths']]]);
        $dependent = $this->entity($org, 'class', 'maths', ['demand' => 8, 'unit' => 'periods-per-week']);
        $edge = $this->edge($org, $provider, $dependent, 'supply', ['group_code' => 'teaching', 'semantics' => 'THRESHOLD', 'qualifications' => ['maths']]);
        $this->post(route('organizations.graph.relationship', $org), [
            ...$edge, 'id' => DB::table('relationships')->where('org_id', $org->id)->value('id'), 'pair_limit' => 7,
        ])->assertSessionHasNoErrors();
        $this->post(route('organizations.graph.entity', $org), [
            ...$this->entityData($org, 'class', 'maths'), 'id' => $dependent, 'label' => 'Mathematics',
            'demand' => 7, 'unit' => 'periods-per-week',
        ])->assertSessionHasNoErrors();

        $this->get(route('organizations.graph', $org))->assertInertia(fn (Assert $page) => $page
            ->component('organizations/graph')->has('entities', 2)->has('relationships', 1)
            ->where('relationships.0.provider_id', $provider)->where('relationships.0.dependent_id', $dependent)
            ->where('relationships.0.pair_limit', 7)->where('groups.0.semantics', 'THRESHOLD')
            ->where('revision', 6));
    }

    public function test_tenant_scope_rejects_foreign_reads_mutations_and_edge_endpoints(): void
    {
        $foreign = $this->workspace('foreign-school');
        $foreignProvider = $this->entity($foreign, 'server', 'private-server');
        $org = $this->workspace('north-school');
        $dependent = $this->entity($org, 'service', 'portal');

        $this->get(route('organizations.graph', $foreign))->assertNotFound();
        $this->post(route('organizations.graph.demo', $foreign))->assertNotFound();
        $this->post(route('organizations.graph.entity', $org), [
            ...$this->entityData($org, 'server', 'foreign'), 'id' => $foreignProvider,
        ])->assertNotFound();
        $this->post(route('organizations.graph.relationship', $org), [
            ...$this->edgeData($org, $foreignProvider, $dependent, 'requires'),
            'group_code' => 'servers', 'semantics' => 'ANY',
        ])->assertSessionHasErrors('provider_id');
        $this->delete(route('organizations.graph.remove', $org), ['record' => 'entity', 'id' => $foreignProvider])
            ->assertNotFound();

        $this->get(route('organizations.graph', $org))->assertInertia(fn (Assert $page) => $page
            ->has('entities', 1)->where('entities.0.id', $dependent)->has('relationships', 0));
    }

    public function test_postgresql_rejects_foreign_edges_and_groups_with_the_wrong_dependent(): void
    {
        $foreign = $this->workspace('foreign-school');
        $foreignProvider = $this->entity($foreign, 'server', 'private-server');
        $org = $this->workspace('north-school');
        $provider = $this->entity($org, 'server', 'primary');
        $dependent = $this->entity($org, 'service', 'portal');
        $another = $this->entity($org, 'service', 'sign-in');
        $type = $this->typeId('relationship_types', $org, 'requires');
        $group = (string) Str::uuid();

        DB::table('dependency_groups')->insert([
            'id' => $group, 'org_id' => $org->id, 'dependent_id' => $dependent, 'code' => 'servers', 'semantics' => 'ANY',
        ]);

        foreach ([[$foreignProvider, $dependent], [$provider, $another]] as [$source, $target]) {
            try {
                DB::transaction(fn () => DB::table('relationships')->insert([
                    'id' => (string) Str::uuid(), 'org_id' => $org->id, 'type_id' => $type,
                    'provider_id' => $source, 'dependent_id' => $target, 'group_id' => $group,
                ]));
                $this->fail('Expected PostgreSQL to reject the composite foreign key.');
            } catch (QueryException $exception) {
                $this->assertSame('23503', (string) $exception->getCode());
            }
        }
        $this->assertDatabaseEmpty('relationships');
    }

    public function test_graph_rules_reject_unqualified_supply_bad_units_and_cycles_atomically(): void
    {
        $org = $this->workspace('north-school');
        $teacher = $this->entity($org, 'teacher', 'alder', [
            'capacity' => 6, 'unit' => 'periods-per-week', 'attributes' => ['qualifications' => ['maths']],
        ]);
        $class = $this->entity($org, 'class', 'science', ['demand' => 5, 'unit' => 'periods-per-week']);
        $service = $this->entity($org, 'service', 'academics');

        $this->post(route('organizations.graph.entity', $org), [
            ...$this->entityData($org, 'class', 'bad-unit'), 'capacity' => 4, 'unit' => 'minutes',
        ])->assertSessionHasErrors('unit');
        $this->post(route('organizations.graph.relationship', $org), [
            ...$this->edgeData($org, $teacher, $class, 'supply'),
            'group_code' => 'teaching', 'semantics' => 'THRESHOLD', 'qualifications' => ['science'],
        ])->assertSessionHasErrors('graph');
        $this->assertDatabaseEmpty('dependency_groups');

        $this->edge($org, $teacher, $class, 'supply', ['group_code' => 'teaching', 'semantics' => 'THRESHOLD']);
        $this->edge($org, $class, $service, 'requires', ['group_code' => 'class', 'semantics' => 'ALL']);
        $this->post(route('organizations.graph.relationship', $org), [
            ...$this->edgeData($org, $service, $teacher, 'requires'), 'group_code' => 'condition', 'semantics' => 'ALL',
        ])->assertSessionHasErrors('graph');
        $this->assertDatabaseCount('relationships', 2);
        $this->assertDatabaseCount('dependency_groups', 2);
    }

    public function test_non_propagating_cycles_are_allowed_but_allocation_feedback_is_rejected(): void
    {
        $org = $this->workspace('north-school');
        $teacher = $this->entity($org, 'teacher', 'birch', [
            'capacity' => 4, 'unit' => 'periods-per-week', 'attributes' => ['qualifications' => ['maths']],
        ]);
        $class = $this->entity($org, 'class', 'maths', ['demand' => 3, 'unit' => 'periods-per-week']);
        $another = $this->entity($org, 'class', 'advanced-maths', ['demand' => 2, 'unit' => 'periods-per-week']);

        $this->edge($org, $class, $another, 'manages');
        $this->edge($org, $another, $class, 'manages');
        foreach ([$class, $another] as $consumer) {
            $this->edge($org, $teacher, $consumer, 'supply', ['group_code' => 'teaching', 'semantics' => 'THRESHOLD']);
        }

        $this->post(route('organizations.graph.relationship', $org), [
            ...$this->edgeData($org, $class, $another, 'requires'), 'group_code' => 'class', 'semantics' => 'ALL',
        ])->assertSessionHasErrors('graph');
        $this->assertDatabaseCount('relationships', 4);
        $this->assertDatabaseCount('dependency_groups', 2);
    }

    public function test_entity_removal_requires_explicit_confirmation_and_cleans_groups(): void
    {
        $org = $this->workspace('north-school');
        $provider = $this->entity($org, 'server', 'primary');
        $dependent = $this->entity($org, 'service', 'portal');
        $this->edge($org, $provider, $dependent, 'requires', ['group_code' => 'servers', 'semantics' => 'ANY']);

        $this->delete(route('organizations.graph.remove', $org), ['record' => 'entity', 'id' => $provider])
            ->assertSessionHasErrors('graph');
        $this->assertDatabaseCount('relationships', 1);
        $this->delete(route('organizations.graph.remove', $org), [
            'record' => 'entity', 'id' => $provider, 'remove_empty_group' => true,
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('entities', ['id' => $provider]);
        $this->assertDatabaseHas('entities', ['id' => $dependent]);
        $this->assertDatabaseEmpty('relationships');
        $this->assertDatabaseEmpty('dependency_groups');
    }

    public function test_fictional_school_loads_into_two_separate_tenants_without_overwriting_edits(): void
    {
        $first = $this->workspace('north-school');
        $this->post(route('organizations.graph.demo', $first))->assertSessionHasNoErrors();
        $firstAlder = DB::table('entities')->where('org_id', $first->id)->where('code', 'alder')->value('id');

        $this->assertDatabaseHas('entities', ['org_id' => $first->id, 'code' => 'alder', 'capacity' => 6, 'unit' => 'periods-per-week']);
        $this->assertDatabaseHas('dependency_groups', ['org_id' => $first->id, 'code' => 'servers', 'semantics' => 'ANY']);
        $this->assertSame(32, (int) DB::table('entities')->where('org_id', $first->id)->sum('demand'));
        $this->post(route('organizations.graph.demo', $first))->assertSessionHasErrors('graph');
        $this->assertDatabaseCount('entities', 41);
        $this->assertDatabaseCount('relationships', 41);

        $second = $this->workspace('south-school');
        $this->post(route('organizations.graph.demo', $second))->assertSessionHasNoErrors();
        $secondAlder = DB::table('entities')->where('org_id', $second->id)->where('code', 'alder')->value('id');
        $this->assertNotSame($firstAlder, $secondAlder);
        $this->assertDatabaseCount('entities', 82);
        $this->get(route('organizations.graph', $first))->assertNotFound();
    }

    private function workspace(string $slug): Organization
    {
        $this->actingAs(User::factory()->create());
        $this->post(route('organizations.store'), ['name' => $slug, 'slug' => $slug])->assertSessionHasNoErrors();
        $org = Organization::query()->where('slug', $slug)->firstOrFail();
        $this->post(route('organizations.graph.catalog', $org))->assertSessionHasNoErrors();

        return $org;
    }

    private function typeId(string $table, Organization $org, string $code): string
    {
        return DB::table($table)->where('org_id', $org->id)->where('code', $code)->value('id');
    }

    private function entityData(Organization $org, string $type, string $code): array
    {
        return ['entity_type_id' => $this->typeId('entity_types', $org, $type), 'code' => $code, 'label' => $code,
            'state' => 'running', 'criticality' => 1, 'attributes' => []];
    }

    private function entity(Organization $org, string $type, string $code, array $values = []): string
    {
        $this->post(route('organizations.graph.entity', $org), $values + $this->entityData($org, $type, $code))
            ->assertSessionHasNoErrors();

        return DB::table('entities')->where('org_id', $org->id)->where('code', $code)->value('id');
    }

    private function edgeData(Organization $org, string $provider, string $dependent, string $type): array
    {
        return ['provider_id' => $provider, 'dependent_id' => $dependent,
            'type_id' => $this->typeId('relationship_types', $org, $type), 'qualifications' => []];
    }

    private function edge(Organization $org, string $provider, string $dependent, string $type, array $values = []): array
    {
        $data = $values + $this->edgeData($org, $provider, $dependent, $type);
        $this->post(route('organizations.graph.relationship', $org), $data)->assertSessionHasNoErrors();

        return $data;
    }
}
