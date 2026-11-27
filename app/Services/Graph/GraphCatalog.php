<?php

namespace App\Services\Graph;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GraphCatalog
{
    public const UNIT = 'periods-per-week';

    public function bootstrap(string $orgId): bool
    {
        $entityTypes = [
            'teacher' => ['Teacher', ['qualifications' => ['type' => 'codes', 'required' => true]]],
            'class' => ['Class', []],
            'classroom' => ['Classroom', []],
            'service' => ['Service', []],
            'server' => ['Server', []],
            'department' => ['Department', []],
            'student-group' => ['Student group', []],
            'facility' => ['Facility', []],
            'resource' => ['Resource', []],
            'activity' => ['Activity', []],
        ];
        $relationshipTypes = [
            'requires' => ['Requires', 'operational'],
            'supply' => ['Supplies', 'allocation'],
            'manages' => ['Manages', 'administrative'],
            'contains' => ['Contains', 'containment'],
            'funds' => ['Funds', 'financial'],
        ];
        $changed = false;

        foreach ($entityTypes as $code => [$label, $schema]) {
            $changed = $this->insert('entity_types', $orgId, $code, $label, $schema) || $changed;
        }
        foreach ($relationshipTypes as $code => [$label, $kind]) {
            $changed = $this->insert('relationship_types', $orgId, $code, $label, [], $kind) || $changed;
        }

        return $changed;
    }

    /** @param array<string, mixed> $schema */
    private function insert(string $table, string $orgId, string $code, string $label, array $schema, ?string $kind = null): bool
    {
        $record = [
            'id' => (string) Str::uuid(),
            'org_id' => $orgId,
            'code' => $code,
            'label' => $label,
            'attribute_schema' => json_encode((object) $schema, JSON_THROW_ON_ERROR),
        ];
        if ($kind !== null) {
            $record['kind'] = $kind;
        }

        return DB::table($table)->insertOrIgnore($record) === 1;
    }
}
