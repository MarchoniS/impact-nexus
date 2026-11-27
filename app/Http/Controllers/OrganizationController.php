<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\OrganizationUser;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        return Inertia::render('organizations/index', [
            'organizations' => $user->organizations()
                ->orderBy('name')->orderBy('organizations.id')->paginate(20)
                ->through(fn (Organization $organization) => $organization->summary()),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $attributes = $this->validated($request);

        $organization = $this->saveWithUniqueSlug(function () use ($attributes, $user) {
            return DB::transaction(function () use ($attributes, $user) {
                $organization = Organization::create($attributes);
                $user->organizations()->attach($organization, ['role' => OrganizationUser::OWNER]);

                return $organization;
            });
        });

        $request->session()->put('active_organization_id', $organization->id);

        return to_route('organizations.edit', $organization);
    }

    public function select(Request $request): RedirectResponse
    {
        $organization = $this->organization($request);
        Gate::authorize('view', $organization);
        $request->session()->put('active_organization_id', $organization->id);

        return to_route('dashboard');
    }

    public function edit(Request $request): Response
    {
        $organization = $this->organization($request);
        Gate::authorize('view', $organization);

        return Inertia::render('organizations/settings', ['organization' => $organization->summary()]);
    }

    public function update(Request $request): RedirectResponse
    {
        $organization = $this->organization($request);
        Gate::authorize('update', $organization);
        $attributes = $this->validated($request, $organization);

        $this->saveWithUniqueSlug(function () use ($organization, $attributes) {
            $organization->update($attributes);

            return $organization;
        });

        return to_route('organizations.edit', $organization);
    }

    private function organization(Request $request): Organization
    {
        $organization = $request->attributes->get('organization');
        abort_unless($organization instanceof Organization, 404);

        return $organization;
    }

    /** @param callable(): Organization $save */
    private function saveWithUniqueSlug(callable $save): Organization
    {
        try {
            return $save();
        } catch (UniqueConstraintViolationException $exception) {
            if (! str_contains($exception->getMessage(), 'organizations_slug_unique')) {
                throw $exception;
            }

            throw ValidationException::withMessages(['slug' => 'This organisation slug is already in use.']);
        }
    }

    /** @return array{name: string, slug: string} */
    private function validated(Request $request, ?Organization $organization = null): array
    {
        $uniqueSlug = Rule::unique('organizations', 'slug');

        if ($organization !== null) {
            $uniqueSlug->ignore($organization);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:120', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $uniqueSlug],
        ]);
    }
}
