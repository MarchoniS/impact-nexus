<?php

namespace App\Services\Graph;

use Closure;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class GraphStore
{
    public function __construct(private GraphRules $rules) {}

    public function scoped(string $table, string $orgId): Builder
    {
        return DB::table($table)->where('org_id', $orgId);
    }

    /** @param Closure(): bool $change */
    public function change(string $orgId, Closure $change): void
    {
        try {
            DB::transaction(function () use ($orgId, $change): void {
                $organization = DB::table('organizations')->where('id', $orgId);
                $organization->lockForUpdate()->firstOrFail();

                if ($change()) {
                    $this->rules->verify($orgId);
                    $organization->increment('graph_revision');
                }
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['graph' => 'This code, relationship, or threshold group already exists in the graph.']);
        }
    }

    /** @param array<string, mixed> $values */
    public function insert(string $table, string $orgId, array $values, ?string $id = null): string
    {
        $id ??= (string) Str::uuid();
        DB::table($table)->insert(['id' => $id, 'org_id' => $orgId] + $values);

        return $id;
    }

    /** @param array<string, mixed> $values */
    public function upsert(string $table, string $orgId, ?string $id, array $values): void
    {
        if ($id === null) {
            $this->insert($table, $orgId, $values);

            return;
        }

        $row = $this->scoped($table, $orgId)->where('id', $id);
        $row->firstOrFail();
        $row->update($values + ['updated_at' => now()]);
    }

    public function removeRelationship(string $orgId, string $id, bool $removeEmptyGroup): void
    {
        $row = $this->scoped('relationships', $orgId)->where('id', $id);
        $edge = $row->firstOrFail();
        $row->delete();

        if ($removeEmptyGroup && $edge->group_id !== null
            && ! $this->scoped('relationships', $orgId)->where('group_id', $edge->group_id)->exists()) {
            $this->scoped('dependency_groups', $orgId)->where('id', $edge->group_id)->delete();
        }
    }
}
