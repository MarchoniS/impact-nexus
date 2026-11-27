<?php

namespace App\Services\Simulation;

use Illuminate\Support\Facades\DB;
use stdClass;

class StudioView
{
    /** @return array<string, mixed> */
    public function frozen(stdClass $snapshot): array
    {
        $content = json_decode($snapshot->payload, true, flags: JSON_THROW_ON_ERROR);
        $labels = json_decode($snapshot->labels, true, flags: JSON_THROW_ON_ERROR);
        $entities = array_map(fn (array $node): array => $node + ['label' => $labels[$node['id']] ?? $node['id']], $content['entities']);

        return [
            'id' => $snapshot->id, 'revision' => $snapshot->graph_revision,
            'engine_version' => $content['engine_compatibility'],
            'entities' => $entities, 'entity_types' => $content['entity_types'],
            'relationship_types' => $content['relationship_types'],
            'relationships' => $content['relationships'], 'groups' => $content['groups'],
        ];
    }

    /** @return array<string, mixed> */
    public function live(string $orgId): array
    {
        return DB::transaction(function () use ($orgId): array {
            $revision = DB::table('organizations')->where('id', $orgId)->sharedLock()->firstOrFail()->graph_revision;
            $scoped = fn (string $table) => DB::table($table)->where('org_id', $orgId)->orderBy('id');

            return [
                'id' => null, 'revision' => $revision, 'engine_version' => config()->string('nexus.engine.version'),
                'entities' => $scoped('entities')->get([
                    'id', 'entity_type_id as type_id', 'label', 'state', 'capacity', 'demand', 'unit',
                ]),
                'entity_types' => $scoped('entity_types')->get(['id', 'code', 'label']),
                'relationship_types' => $scoped('relationship_types')->get(['id', 'code', 'label', 'kind']),
                'groups' => $scoped('dependency_groups')->get(['id', 'dependent_id', 'semantics']),
                'relationships' => $scoped('relationships')->get(['id', 'type_id', 'provider_id', 'dependent_id', 'group_id', 'pair_limit']),
            ];
        });
    }
}
