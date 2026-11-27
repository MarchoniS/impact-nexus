<?php

namespace App\Services\Graph;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GraphRules
{
    public const NODE_LIMIT = 500;

    public const EDGE_LIMIT = 2000;

    public function verify(string $orgId): void
    {
        $nodes = DB::table('entities')->where('org_id', $orgId)->get()->keyBy('id');
        $groups = DB::table('dependency_groups')->where('org_id', $orgId)->get()->keyBy('id');
        $types = DB::table('relationship_types')->where('org_id', $orgId)->pluck('kind', 'id');
        $edges = DB::table('relationships')->where('org_id', $orgId)->get();

        if ($nodes->count() > self::NODE_LIMIT || $groups->count() > self::EDGE_LIMIT || $edges->count() > self::EDGE_LIMIT) {
            $this->reject('This change exceeds the graph size limit.');
        }

        $adjacent = [];
        $indegree = array_fill_keys($nodes->keys()->all(), 0);
        $participants = $consumers = $usedGroups = [];

        foreach ($edges as $edge) {
            $kind = $types[$edge->type_id];
            $group = $groups->get($edge->group_id);

            if ($kind === 'operational' || $kind === 'allocation') {
                if ($group === null
                    || ($kind === 'operational' && ! in_array($group->semantics, ['ALL', 'ANY'], true))
                    || ($kind === 'allocation' && $group->semantics !== 'THRESHOLD')) {
                    $this->reject('Choose a dependency group compatible with the relationship type.');
                }

                $adjacent[$edge->provider_id][] = $edge->dependent_id;
                $indegree[$edge->dependent_id]++;
                $usedGroups[$group->id] = true;
            } elseif ($group !== null) {
                $this->reject('Context relationships cannot participate in dependency groups.');
            }

            if ($kind === 'allocation') {
                $provider = $nodes[$edge->provider_id];
                $consumer = $nodes[$edge->dependent_id];
                if ($provider->capacity === null || $consumer->demand === null || $provider->unit !== $consumer->unit) {
                    $this->reject('Allocation requires a capacity provider and a demand consumer with matching units.');
                }

                $requirements = json_decode($group->requirements, true, flags: JSON_THROW_ON_ERROR);
                $attributes = json_decode($provider->attributes, true, flags: JSON_THROW_ON_ERROR);
                if (array_diff($requirements['qualifications'] ?? [], $attributes['qualifications'] ?? []) !== []) {
                    $this->reject('The provider does not meet the dependency group qualifications.');
                }

                $participants[$provider->id] = $participants[$consumer->id] = true;
                $consumers[$consumer->id] = true;
            } elseif ($edge->pair_limit !== null) {
                $this->reject('Only allocation relationships accept a pair limit.');
            }
        }

        if (count($usedGroups) !== $groups->count()) {
            $this->reject('A dependency group would have no providers. Remove the empty group explicitly.');
        }

        $queue = array_keys($indegree, 0, true);
        for ($index = 0; $index < count($queue); $index++) {
            foreach ($adjacent[$queue[$index]] ?? [] as $target) {
                if (--$indegree[$target] === 0) {
                    $queue[] = $target;
                }
            }
        }

        if (count($queue) !== count($indegree)) {
            $this->reject('Operational and allocation cycles are unsupported.');
        }

        $queue = array_keys($consumers);
        $visited = $consumers;
        for ($index = 0; $index < count($queue); $index++) {
            foreach ($adjacent[$queue[$index]] ?? [] as $target) {
                if (isset($participants[$target])) {
                    $this->reject('An allocation consumer cannot feed another allocation participant.');
                }

                if (! isset($visited[$target])) {
                    $visited[$target] = true;
                    $queue[] = $target;
                }
            }
        }
    }

    private function reject(string $message): never
    {
        throw ValidationException::withMessages(['graph' => $message]);
    }
}
