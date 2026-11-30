<?php

namespace App\Services\Graph;

use Illuminate\Support\Facades\File;
use Illuminate\Validation\ValidationException;

class EducationGraph
{
    public function __construct(private GraphStore $store, private GraphCatalog $catalog) {}

    public static function fixtureId(string $orgId, int $ordinal): string
    {
        $prefix = substr(hash('sha256', 'education-1:'.$orgId), 0, 12);

        return sprintf('%s-%s-4000-8000-%012d', substr($prefix, 0, 8), substr($prefix, 8), $ordinal);
    }

    public function load(string $orgId): void
    {
        $this->store->change($orgId, function () use ($orgId): bool {
            if ($this->store->scoped('entities', $orgId)->exists()) {
                throw ValidationException::withMessages(['graph' => 'The synthetic school can only be loaded into an empty graph.']);
            }

            $fixture = File::json(base_path('demo-data/education-1.json'));
            $this->catalog->bootstrap($orgId);
            $entityTypes = $this->store->scoped('entity_types', $orgId)->pluck('id', 'code');
            $relationshipTypes = $this->store->scoped('relationship_types', $orgId)->pluck('id', 'code');
            $entities = $groups = [];
            // A tenant-specific prefix keeps the fixture portable and the suffix preserves fixture order.
            foreach ($fixture['entities'] as $entity) {
                $id = self::fixtureId($orgId, $entity['ordinal']);
                $entities[$entity['code']] = $this->store->insert('entities', $orgId, [
                    'entity_type_id' => $entityTypes[$entity['type']],
                    'code' => $entity['code'],
                    'label' => $entity['label'],
                    'state' => $entity['state'],
                    'capacity' => $entity['capacity'],
                    'demand' => $entity['demand'],
                    'unit' => $entity['unit'],
                    'attributes' => json_encode((object) $entity['attributes'], JSON_THROW_ON_ERROR),
                ], $id);
            }

            foreach ($fixture['groups'] as $group) {
                $groups[$group['dependent']][$group['code']] = $this->store->insert('dependency_groups', $orgId, [
                    'dependent_id' => $entities[$group['dependent']],
                    'code' => $group['code'],
                    'semantics' => $group['semantics'],
                    'requirements' => json_encode((object) $group['requirements'], JSON_THROW_ON_ERROR),
                ]);
            }

            foreach ($fixture['relationships'] as $edge) {
                $this->store->insert('relationships', $orgId, [
                    'type_id' => $relationshipTypes[$edge['type']],
                    'provider_id' => $entities[$edge['provider']],
                    'dependent_id' => $entities[$edge['dependent']],
                    'group_id' => $groups[$edge['dependent']][$edge['group']] ?? null,
                ]);
            }

            return true;
        });
    }
}
