<?php

namespace App\Services\Simulation;

use stdClass;

class ResultContract
{
    private const MAX_QUANTITY = 5_000_000;

    /**
     * @param  array<string, mixed>  $request
     */
    public function verify(stdClass $result, array $request, bool $recovery = false): void
    {
        $data = $this->object($result, 'schema_version engine_version status run_id snapshot_id input_hash result_hash baseline outcome direct_impacts indirect_impacts assumptions warnings recovery_alternatives execution');
        $snapshot = $request['snapshot'];
        $content = $snapshot['content'];
        $execution = $this->object($data['execution'], 'request_id duration_ms');
        $this->check($data['schema_version'] === '1.0' && $data['status'] === 'completed'
            && $data['engine_version'] === $request['expected_engine_version'] && $data['run_id'] === $request['run_id']
            && $data['snapshot_id'] === $snapshot['snapshot_id'] && $data['input_hash'] === $request['input_hash']
            && $execution['request_id'] === $request['request_id'] && $data['recovery_alternatives'] === []);
        $this->number($execution['duration_ms'], 5_000_000);

        $material = $data;
        foreach (['result_hash', 'run_id', 'snapshot_id', 'recovery_alternatives', 'execution'] as $key) {
            unset($material[$key]);
        }
        $this->check(is_string($data['result_hash']) && hash_equals(CanonicalJson::hash($material), $data['result_hash']));

        $entities = array_column($content->entities, null, 'id');
        $groups = array_column($content->groups, null, 'id');
        $relationships = array_column($content->relationships, null, 'id');
        $pairs = [];
        $groupProviders = [];
        foreach ($relationships as $edge) {
            if ($edge->group_id !== null) {
                $pairs[$edge->group_id][$edge->provider_id] = $edge;
                $groupProviders[$edge->group_id][$edge->provider_id] = true;
            }
        }
        $baseline = $this->metrics($data['baseline'], $entities, $groups, $pairs, $groupProviders);
        $targets = RunCoordinator::canonicalTargets($request['scenario']);
        $unavailable = $targets;
        $reserved = [];
        if ($recovery) {
            foreach ($request['actions'] as $action) {
                $provider = $action['provider_id'];
                if ($action['action'] === 'activate_standby') {
                    $entities[$provider] = (object) [...(array) $entities[$provider], 'capacity' => $action['quantity']];
                    $targets[] = $provider;
                } else {
                    $dependent = $action['dependent_id'];
                    $pair = $provider.':'.$dependent;
                    $reserved[$pair] = ($reserved[$pair] ?? 0) + $action['quantity'];
                    $targets[] = $dependent;
                }
            }
            $targets = array_values(array_unique($targets));
            sort($targets, SORT_STRING);
        }
        $outcome = $this->metrics($data['outcome'], $entities, $groups, $pairs, $groupProviders, $reserved);
        $expectedDirect = array_fill_keys($targets, true);
        foreach ($unavailable as $id) {
            $this->check($outcome[$id]->state === 'unavailable');
        }
        $expectedIndirect = [];
        foreach ($baseline as $id => $metric) {
            if (! isset($expectedDirect[$id]) && $metric != $outcome[$id]) {
                $expectedIndirect[$id] = true;
            }
        }
        $eventRefs = [];
        foreach ($targets as $index => $id) {
            $eventRefs[($index + 1).':'.$id] = true;
        }

        foreach (['direct_impacts' => $expectedDirect, 'indirect_impacts' => $expectedIndirect] as $key => $expected) {
            foreach ($this->items($data[$key], 500) as $entry) {
                $impact = $this->object($entry, 'entity_id before after event_refs causes consequence paths paths_truncated');
                $id = $this->ref($impact['entity_id'], $expected);
                unset($expected[$id]);
                $this->check(CanonicalJson::encode($impact['before']) === CanonicalJson::encode($baseline[$id])
                    && CanonicalJson::encode($impact['after']) === CanonicalJson::encode($outcome[$id]));
                $refs = $this->items($impact['event_refs'], 500);
                $this->check($refs !== [] && is_bool($impact['paths_truncated']));
                foreach ($refs as $ref) {
                    $this->ref($ref, $eventRefs);
                }
                $consequence = $this->object($impact['consequence'], 'state_change served_delta shortage_delta unit');
                $before = $baseline[$id];
                $after = $outcome[$id];
                $this->check($consequence['state_change'] === ($before->state !== $after->state)
                    && $consequence['served_delta'] === ($before->served === null ? null : $after->served - $before->served)
                    && $consequence['shortage_delta'] === ($before->shortage === null ? null : $after->shortage - $before->shortage)
                    && $consequence['unit'] === $after->unit);
                foreach ($this->items($impact['causes'], 2001) as $value) {
                    $cause = $this->object($value, 'kind group_id provider_ids evidence_refs');
                    $this->check(in_array($cause['kind'], ['intrinsic', 'hard_gate', 'shared_pool'], true));
                    if ($cause['group_id'] !== null) {
                        $group = $this->ref($cause['group_id'], $groups);
                        $this->check($groups[$group]->dependent_id === $id);
                    } else {
                        $this->check($cause['kind'] === 'intrinsic' && isset($expectedDirect[$id]));
                    }
                    foreach ($this->items($cause['provider_ids'], 500) as $provider) {
                        $this->ref($provider, $entities);
                    }
                    foreach ($this->items($cause['evidence_refs'], 3) as $ref) {
                        $this->check(is_string($ref) && ($ref === 'group:'.$cause['group_id'] || $ref === 'pool:periods-per-week'));
                    }
                }
                foreach ($this->items($impact['paths'], 8) as $path) {
                    $previous = null;
                    foreach ($this->items($path, 500) as $segment) {
                        $part = $this->object($segment, 'from_entity_id to_entity_id relationship_id');
                        $edge = $relationships[$this->ref($part['relationship_id'], $relationships)];
                        $this->check($edge->group_id !== null && $part['from_entity_id'] === $edge->provider_id
                            && $part['to_entity_id'] === $edge->dependent_id && ($previous === null
                                ? in_array($edge->provider_id, $targets, true) : $previous === $edge->provider_id));
                        $previous = $part['to_entity_id'];
                    }
                    $this->check($previous === $id);
                }
            }
            $this->check($expected === []);
        }

        foreach (['warnings', 'assumptions'] as $key) {
            foreach ($this->items($data[$key], 40) as $value) {
                $notice = $this->object($value, 'code entity_ids message_key');
                foreach (['code', 'message_key'] as $field) {
                    $this->check(is_string($notice[$field]) && preg_match('/\A[a-z0-9-]{1,40}\z/', $notice[$field]) === 1);
                }
                foreach ($this->items($notice['entity_ids'], 500) as $id) {
                    $this->ref($id, $entities);
                }
            }
        }
    }

    /** @param array<string, mixed> $request */
    public function verifyRecovery(stdClass $result, array $request, stdClass $shortage): void
    {
        $data = $this->object($result, 'candidate_id feasibility cost_minor currency input_hash warnings violations evaluation');
        $content = $request['snapshot']['content'];
        $this->check($data['candidate_id'] === $request['candidate_id'] && $data['input_hash'] === $request['input_hash']
            && $data['currency'] === $content->currency && $data['warnings'] === []);
        $catalogue = array_column($content->rule->recovery_catalog, null, 'action_id');
        $cost = 0;
        foreach ($request['actions'] as $action) {
            $entry = $catalogue[$action['action_id']];
            $cost += $entry->cost->fixed_minor + $entry->cost->per_period_minor * $action['quantity'];
        }
        $this->check($data['cost_minor'] === null || $data['cost_minor'] === $cost);
        if ($data['feasibility'] === 'infeasible') {
            $issues = $this->items($data['violations'], 4);
            $this->check($issues !== [] && $data['evaluation'] === null);
            $entities = array_column($content->entities, null, 'id');
            foreach ($issues as $issue) {
                $violation = $this->object($issue, 'code entity_ids');
                $this->check(in_array($violation['code'], ['invalid_offer', 'duplicate_action', 'invalid_standby',
                    'standby_blocked', 'ineligible_pair', 'pair_limit', 'provider_capacity', 'consumer_demand', 'budget_exceeded'], true));
                foreach ($this->items($violation['entity_ids'], 2) as $id) {
                    $this->ref($id, $entities);
                }
            }

            return;
        }
        $evaluation = $data['evaluation'];
        $this->check($data['feasibility'] === 'feasible' && $data['violations'] === [] && $data['cost_minor'] === $cost
            && ($request['budget_minor'] === null || $cost <= $request['budget_minor']));
        if (! $evaluation instanceof stdClass) {
            throw new EngineFailure('invalid_response');
        }
        $this->verify($evaluation, $request, true);
        $this->check(CanonicalJson::encode($evaluation->baseline) === CanonicalJson::encode($shortage->baseline));
    }

    /**
     * @param  array<string, stdClass>  $entities
     * @param  array<string, stdClass>  $groups
     * @param  array<string, array<string, stdClass>>  $pairs
     * @param  array<string, array<string, true>>  $groupProviders
     * @param  array<string, int>  $reserved
     * @return array<string, stdClass>
     */
    private function metrics(mixed $value, array $entities, array $groups, array $pairs, array $groupProviders, array $reserved = []): array
    {
        $metrics = $this->object($value, 'pools entities dependency_evaluations allocations constraint_violations');
        $used = $served = $seen = [];
        foreach ($this->items($metrics['allocations'], 2000) as $entry) {
            $row = $this->object($entry, 'provider_id dependent_id group_id unit quantity reserved');
            $provider = $this->ref($row['provider_id'], $entities);
            $dependent = $this->ref($row['dependent_id'], $entities);
            $group = $this->ref($row['group_id'], $groups);
            $edge = $pairs[$group][$provider] ?? null;
            $quantity = $this->number($row['quantity'], 10_000);
            $pair = $provider.':'.$dependent;
            $fixed = $reserved[$pair] ?? 0;
            $this->check($edge !== null && $groups[$group]->semantics === 'THRESHOLD'
                && $edge->dependent_id === $dependent && $row['unit'] === $entities[$provider]->unit && $row['unit'] === $entities[$dependent]->unit
                && $quantity > 0 && ($edge->pair_limit === null || $quantity <= $edge->pair_limit)
                && $row['reserved'] === $fixed && $fixed <= $quantity && ! isset($seen[$group][$provider]));
            unset($reserved[$pair]);
            $seen[$group][$provider] = true;
            $used[$provider] = ($used[$provider] ?? 0) + $quantity;
            $served[$dependent] = ($served[$dependent] ?? 0) + $quantity;
        }
        $this->check($reserved === []);

        $records = [];
        $required = $covered = 0;
        $expectedProviders = [];
        $hasPool = false;
        foreach ($this->items($metrics['entities'], 500) as $entry) {
            $item = $this->object($entry, 'entity_id state demand served shortage unit');
            $id = $this->ref($item['entity_id'], $entities);
            $entity = $entities[$id];
            $this->check(! isset($records[$id]) && in_array($item['state'], ['running', 'degraded', 'unavailable'], true)
                && $item['demand'] === $entity->demand && $item['unit'] === $entity->unit);
            $hasPool = $hasPool || $entity->unit !== null;
            if ($entity->capacity !== null) {
                $available = $item['state'] === 'running' ? $entity->capacity : 0;
                $this->check(($used[$id] ?? 0) <= $available);
                $expectedProviders[$id] = $available;
            }
            if ($entity->demand !== null) {
                $servedQuantity = $served[$id] ?? 0;
                $this->check($item['served'] === $servedQuantity && $servedQuantity <= $entity->demand
                    && ($item['state'] !== 'unavailable' || $servedQuantity === 0)
                    && $item['shortage'] === $entity->demand - $servedQuantity);
                $required += $entity->demand;
                $covered += $servedQuantity;
            } else {
                $this->check($item['served'] === null && $item['shortage'] === null);
            }
            $records[$id] = (object) $item;
        }
        $this->check(count($records) === count($entities));

        $pools = $this->items($metrics['pools'], 1);
        $this->check(count($pools) === ($hasPool ? 1 : 0));
        foreach ($pools as $value) {
            $pool = $this->object($value, 'unit horizon_days demand served uncovered covered_ratio provider_usage');
            $this->check($pool['unit'] === 'periods-per-week' && $pool['horizon_days'] === 7
                && $pool['demand'] === $required && $pool['served'] === $covered && $pool['uncovered'] === $required - $covered);
            $this->ratio($pool['covered_ratio'], $covered, $required);
            foreach ($this->items($pool['provider_usage'], 500) as $value) {
                $provider = $this->object($value, 'provider_id available allocated ratio');
                $id = $this->ref($provider['provider_id'], $expectedProviders);
                $available = $expectedProviders[$id];
                $allocated = $used[$id] ?? 0;
                $this->check($provider['available'] === $available && $provider['allocated'] === $allocated);
                $this->ratio($provider['ratio'], $allocated, $available);
                unset($expectedProviders[$id]);
            }
        }
        $this->check($expectedProviders === []);

        $evaluated = [];
        foreach ($this->items($metrics['dependency_evaluations'], 2000) as $value) {
            $evaluation = $this->object($value, 'group_id satisfied provider_ids matching_provider_ids allocated required');
            $id = $this->ref($evaluation['group_id'], $groups);
            $this->check(! isset($evaluated[$id]) && is_bool($evaluation['satisfied']));
            $evaluated[$id] = true;
            $providers = array_keys($groupProviders[$id] ?? []);
            sort($providers, SORT_STRING);
            $this->check($evaluation['provider_ids'] === $providers);
            $matching = array_values(array_filter($providers, fn (string $provider): bool => $records[$provider]->state === 'running'));
            $this->check($evaluation['matching_provider_ids'] === $matching);
            $group = $groups[$id];
            if ($group->semantics === 'THRESHOLD') {
                $dependent = $records[$group->dependent_id];
                $this->check($evaluation['required'] === $dependent->demand && $evaluation['allocated'] === $dependent->served
                    && $evaluation['satisfied'] === ($dependent->state === 'running'));
            } else {
                $this->check($evaluation['allocated'] === null && $evaluation['required'] === null
                    && $evaluation['satisfied'] === ($group->semantics === 'ALL' ? $matching === $providers : $matching !== []));
            }
        }
        $this->check(count($evaluated) === count($groups));

        foreach ($this->items($metrics['constraint_violations'], 500) as $value) {
            $constraint = $this->object($value, 'code entity_ids group_id attributes');
            $ids = $this->items($constraint['entity_ids'], 1);
            $this->check(count($ids) === 1 && in_array($constraint['code'], ['blocked', 'uncovered'], true));
            $id = $this->ref($ids[0], $entities);
            $attrs = $this->object($constraint['attributes'], 'shortage');
            $this->check($this->number($attrs['shortage'], 10_000) > 0 && $attrs['shortage'] === $records[$id]->shortage);
            if ($constraint['group_id'] !== null) {
                $this->check($groups[$this->ref($constraint['group_id'], $groups)]->dependent_id === $id);
            }
        }

        return $records;
    }

    private function ratio(mixed $value, int $numerator, int $denominator): void
    {
        if ($denominator === 0) {
            $this->check($value === null);

            return;
        }
        $pair = $this->object($value, 'numerator denominator');
        $this->check($pair['numerator'] === $numerator && $pair['denominator'] === $denominator);
    }

    /** @return array<string, mixed> */
    private function object(mixed $value, string $keys): array
    {
        if (! $value instanceof stdClass) {
            throw new EngineFailure('invalid_response');
        }

        $actual = (array) $value;
        $expected = array_fill_keys(explode(' ', $keys), true);
        $this->check(count($actual) === count($expected) && array_diff_key($actual, $expected) === []);

        return $actual;
    }

    /** @return list<mixed> */
    private function items(mixed $value, int $limit): array
    {
        if (! is_array($value) || ! array_is_list($value) || count($value) > $limit) {
            throw new EngineFailure('invalid_response');
        }

        return $value;
    }

    /** @param array<string, mixed> $known */
    private function ref(mixed $id, array $known): string
    {
        if (! is_string($id) || ! array_key_exists($id, $known)) {
            throw new EngineFailure('invalid_response');
        }

        return $id;
    }

    private function number(mixed $value, int $maximum = self::MAX_QUANTITY): int
    {
        if (! is_int($value) || $value < 0 || $value > $maximum) {
            throw new EngineFailure('invalid_response');
        }

        return $value;
    }

    private function check(bool $valid): void
    {
        if (! $valid) {
            throw new EngineFailure('invalid_response');
        }
    }
}
