<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrganizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_create_select_and_update_organizations(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $first = $this->createOrganization('north-school');
        $second = $this->createOrganization('south-school');

        $this->assertDatabaseHas('organization_users', [
            'org_id' => $second->id, 'user_id' => $user->id, 'role' => 'owner',
        ]);
        $this->post(route('organizations.select', $first))->assertRedirect(route('dashboard'))
            ->assertSessionHas('active_organization_id', $first->id);

        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->where('workspace.active.id', $first->id)
            ->has('workspace.options', 2));

        $this->get(route('organizations.edit', $first))->assertOk();
        $this->patch(route('organizations.update', $first), ['name' => 'North Academy', 'slug' => 'north-school'])
            ->assertSessionHasNoErrors()->assertRedirect(route('organizations.edit', $first));
        $this->assertSame('North Academy', $first->fresh()->name);
    }

    public function test_foreign_workspace_is_absent_from_props_and_all_scoped_routes(): void
    {
        $owner = User::factory()->create();
        $this->actingAs($owner);
        $private = $this->createOrganization('private-school');

        $visitor = User::factory()->create();
        $this->actingAs($visitor)->withSession(['active_organization_id' => $private->id]);
        $this->get(route('organizations.index'))->assertInertia(fn (Assert $page) => $page
            ->has('organizations.data', 0)
            ->has('workspace.options', 0)
            ->where('workspace.active', null))
            ->assertSessionMissing('active_organization_id');

        $this->get(route('organizations.edit', $private))->assertNotFound();
        $this->post(route('organizations.select', $private))->assertNotFound()
            ->assertSessionMissing('active_organization_id');
        $this->patch(route('organizations.update', $private), ['name' => 'Changed', 'slug' => 'changed'])
            ->assertNotFound();
        $this->assertSame('private-school', $private->fresh()->slug);
        $this->get(route('organizations.edit', 'invalid-uuid'))->assertNotFound();
    }

    public function test_guests_cannot_read_or_create_organizations(): void
    {
        $this->get(route('organizations.index'))->assertRedirect(route('login'));
        $this->post(route('organizations.store'), ['name' => 'School', 'slug' => 'school'])
            ->assertRedirect(route('login'));
        $this->assertDatabaseEmpty('organizations');
    }

    public function test_invalid_or_duplicate_slugs_do_not_create_partial_memberships(): void
    {
        $this->actingAs(User::factory()->create());
        $this->createOrganization('school');

        foreach (['School!', 'school'] as $slug) {
            $this->post(route('organizations.store'), ['name' => 'Another school', 'slug' => $slug])
                ->assertSessionHasErrors('slug');
        }

        $this->assertDatabaseCount('organizations', 1);
        $this->assertDatabaseCount('organization_users', 1);
    }

    public function test_database_rejects_a_second_owner(): void
    {
        $this->actingAs(User::factory()->create());
        $organization = $this->createOrganization('school');

        $this->expectException(QueryException::class);
        DB::table('organization_users')->insert([
            'org_id' => $organization->id, 'user_id' => User::factory()->create()->id, 'role' => 'owner',
        ]);
    }

    public function test_database_rejects_an_unapproved_membership_role(): void
    {
        $user = User::factory()->create();
        $organization = Organization::create(['name' => 'School', 'slug' => 'school']);

        $this->expectException(QueryException::class);
        DB::table('organization_users')->insert([
            'org_id' => $organization->id, 'user_id' => $user->id, 'role' => 'viewer',
        ]);
    }

    private function createOrganization(string $slug): Organization
    {
        $this->post(route('organizations.store'), ['name' => $slug, 'slug' => $slug])
            ->assertSessionHasNoErrors()->assertRedirect();

        return Organization::query()->where('slug', $slug)->firstOrFail();
    }
}
