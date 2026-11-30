<?php

namespace App\Services\Simulation;

use App\Services\Graph\EducationGraph;
use App\Services\Graph\GraphRules;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use stdClass;

class SnapshotStore
{
    public function __construct(private GraphRules $rules) {}

    /** The caller holds the graph revision lock. */
    public function capture(string $orgId, int $revision, string $version): string
    {
        $this->rules->verify($orgId);
        $query = fn (string $table) => DB::table($table)->where('org_id', $orgId)->orderBy('id');
        $entities = $query('entities')->get(['id', 'entity_type_id as type_id', 'state', 'criticality', 'capacity', 'demand', 'unit', 'attributes', 'label']);
        $labels = $entities->pluck('label', 'id')->all();
        $birch = EducationGraph::fixtureId($orgId, 2);
        $spruce = EducationGraph::fixtureId($orgId, 4);
        $science = EducationGraph::fixtureId($orgId, 11);
        $catalog = isset($labels[$birch], $labels[$spruce], $labels[$science]) ? [
            ['action_id' => EducationGraph::fixtureId($orgId, 801), 'action' => 'reserve_allocation',
                'provider_id' => $birch, 'dependent_id' => $science, 'min_quantity' => 1, 'max_quantity' => 1,
                'cost' => ['currency' => 'INR', 'fixed_minor' => 2000, 'per_period_minor' => 0]],
            ['action_id' => EducationGraph::fixtureId($orgId, 802), 'action' => 'activate_standby',
                'provider_id' => $spruce, 'dependent_id' => null, 'min_quantity' => 1, 'max_quantity' => 3,
                'cost' => ['currency' => 'INR', 'fixed_minor' => 0, 'per_period_minor' => 5000]],
        ] : [];
        $ruleVersion = $catalog === [] ? '1.0' : '1.1';
        $rule = [
            'code' => 'education',
            'version' => $ruleVersion,
            'semantics' => ['operators' => ['ALL', 'ANY', 'THRESHOLD'], 'units' => ['periods-per-week'], 'events' => ['set_unavailable']],
            'recovery_catalog' => $catalog,
        ];
        $ruleHash = CanonicalJson::hash($rule);
        $ruleRow = DB::table('rule_versions')->where('org_id', $orgId)->where('code', 'education')->where('version', $ruleVersion)
            ->select('id')->selectRaw("encode(content_hash, 'hex') as hash")->first();
        $ruleId = $ruleRow?->id;
        if ($ruleRow === null) {
            $ruleId = (string) Str::uuid();
            DB::table('rule_versions')->insert([
                'id' => $ruleId, 'org_id' => $orgId, 'code' => 'education', 'version' => $ruleVersion,
                'payload' => CanonicalJson::encode($rule), 'content_hash' => $this->bytea($ruleHash),
            ]);
        } elseif (! hash_equals($ruleRow->hash, $ruleHash)) {
            throw ValidationException::withMessages(['targets' => 'The stored graph rule version is incompatible.']);
        }

        $content = [
            'schema_version' => '1.0', 'graph_revision' => $revision, 'org_id' => $orgId,
            'engine_compatibility' => $version, 'horizon_days' => 7, 'currency' => 'INR',
            'rule' => $rule + ['content_hash' => $ruleHash],
            'entity_types' => $query('entity_types')->get(['id', 'code', 'attribute_schema'])
                ->map(fn (stdClass $row) => $this->decodeField($row, 'attribute_schema'))->all(),
            'relationship_types' => $query('relationship_types')->get(['id', 'code', 'kind', 'attribute_schema'])
                ->map(fn (stdClass $row) => $this->decodeField($row, 'attribute_schema'))->all(),
            'entities' => $entities->map(function (stdClass $row): stdClass {
                unset($row->label);

                return $this->decodeField($row, 'attributes');
            })->all(),
            'groups' => $query('dependency_groups')->get(['id', 'dependent_id', 'semantics', 'requirements'])
                ->map(fn (stdClass $row) => $this->decodeField($row, 'requirements'))->all(),
            'relationships' => $query('relationships')->get(['id', 'type_id', 'provider_id', 'dependent_id', 'group_id', 'pair_limit', 'attributes'])
                ->map(fn (stdClass $row) => $this->decodeField($row, 'attributes'))->all(),
        ];
        $encoded = CanonicalJson::encode($content);
        if (strlen($encoded) > 1_015_808) {
            throw ValidationException::withMessages(['targets' => 'The captured graph is too large to simulate.']);
        }
        $hash = hash('sha256', $encoded);
        $existing = DB::table('snapshots')->where('org_id', $orgId)->where('content_hash', $this->bytea($hash))->value('id');
        if ($existing !== null) {
            return $existing;
        }

        $id = (string) Str::uuid();
        DB::table('snapshots')->insert([
            'id' => $id, 'org_id' => $orgId, 'rule_version_id' => $ruleId, 'schema_version' => '1.0', 'graph_revision' => $revision,
            'content_hash' => $this->bytea($hash), 'payload' => $encoded, 'labels' => CanonicalJson::encode((object) $labels),
        ]);

        return $id;
    }

    public function forRun(string $orgId, string $id): stdClass
    {
        return DB::table('snapshots')->where('org_id', $orgId)->where('id', $id)
            ->select(['id', 'payload', 'labels', 'graph_revision'])
            ->selectRaw("encode(content_hash, 'hex') as hash")->firstOrFail();
    }

    private function decodeField(stdClass $row, string $key): stdClass
    {
        $row->{$key} = json_decode($row->{$key}, flags: JSON_THROW_ON_ERROR);
        if (isset($row->{$key}->qualifications) && is_array($row->{$key}->qualifications)) {
            sort($row->{$key}->qualifications, SORT_STRING);
        }

        return $row;
    }

    private function bytea(string $hash): string
    {
        return '\x'.$hash;
    }
}
