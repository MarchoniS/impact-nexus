<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /** @return array<string, mixed> */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => fn () => $request->user() instanceof User
                ? ['user' => $request->user()->only(['id', 'name', 'email'])]
                : ['user' => null],
            'workspace' => fn () => $this->workspace($request),
            'canCheckEngineHealth' => fn () => Gate::allows('check-engine-health'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /** @return array<string, mixed>|null */
    private function workspace(Request $request): ?array
    {
        $user = $request->user();

        if (! $user instanceof User) {
            return null;
        }

        $organizations = $user->organizations()->orderBy('name')->orderBy('organizations.id');
        $scoped = $request->attributes->get('organization');
        $id = $request->session()->get('active_organization_id');
        $active = $scoped instanceof Organization ? $scoped : (
            is_string($id) && Str::isUuid($id) ? (clone $organizations)->whereKey($id)->first() : null
        );

        if ($active === null && $id !== null) {
            $request->session()->forget('active_organization_id');
        }

        return [
            'active' => $active?->summary(),
            'options' => $organizations->limit(20)->get()->map(fn (Organization $organization) => $organization->summary()),
        ];
    }
}
