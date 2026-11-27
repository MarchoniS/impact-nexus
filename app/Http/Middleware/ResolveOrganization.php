<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class ResolveOrganization
{
    public function handle(Request $request, Closure $next): Response
    {
        $id = $request->route('organization');
        $user = $request->user();

        abort_unless($user instanceof User && is_string($id) && Str::isUuid($id), 404);

        $request->attributes->set('organization', $user->organizations()->whereKey($id)->firstOrFail());

        return $next($request);
    }
}
