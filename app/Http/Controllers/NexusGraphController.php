<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Services\Graph\EducationGraph;
use App\Services\Graph\GraphCatalog;
use App\Services\Graph\GraphStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class NexusGraphController extends Controller
{
    private const CODE = 'regex:/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/';

    public function __construct(private GraphStore $store) {}

    public function show(Request $request): Response
    {
        $org = $this->organization($request, 'view');

        return Inertia::render('organizations/graph', DB::transaction(function () use ($org): array {
            $revision = DB::table('organizations')->where('id', $org->id)->sharedLock()->firstOrFail()->graph_revision;
            $query = fn (string $table) => $this->store->scoped($table, $org->id);
            $entities = $query('entities')->orderBy('id')
                ->get(['id', 'entity_type_id', 'code', 'label', 'state', 'criticality', 'capacity', 'demand', 'unit', 'attributes']);
            $entityTypes = $query('entity_types')->orderBy('label')->get(['id', 'code', 'label', 'attribute_schema']);
            $groups = $query('dependency_groups')->orderBy('code')->orderBy('id')->get(['id', 'dependent_id', 'code', 'semantics', 'requirements']);
            foreach ([$entities, $entityTypes, $groups] as $index => $rows) {
                $field = ['attributes', 'attribute_schema', 'requirements'][$index];
                foreach ($rows as $row) {
                    $row->{$field} = json_decode($row->{$field}, flags: JSON_THROW_ON_ERROR);
                }
            }

            return [
                'organization' => $org->summary(),
                'revision' => $revision,
                'entities' => $entities,
                'entityTypes' => $entityTypes,
                'relationshipTypes' => $query('relationship_types')->orderBy('label')->get(['id', 'label', 'kind']),
                'relationships' => $query('relationships')->orderBy('id')->get(['id', 'type_id', 'provider_id', 'dependent_id', 'group_id', 'pair_limit']),
                'groups' => $groups,
            ];
        }));
    }

    public function catalog(Request $request, GraphCatalog $catalog): RedirectResponse
    {
        $org = $this->organization($request);
        $this->store->change($org->id, fn () => $catalog->bootstrap($org->id));

        return $this->redirect($org);
    }

    public function seed(Request $request, EducationGraph $demo): RedirectResponse
    {
        $org = $this->organization($request);
        $demo->load($org->id);

        return $this->redirect($org);
    }

    public function saveEntity(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $this->store->change($org->id, function () use ($request, $org): bool {
            $data = $request->validate([
                'id' => ['nullable', 'uuid'],
                'entity_type_id' => ['required', 'uuid', Rule::exists('entity_types', 'id')->where('org_id', $org->id)],
                'code' => ['required', 'string', 'max:80', self::CODE],
                'label' => ['required', 'string', 'max:120'],
                'state' => ['required', Rule::in(['running', 'unavailable'])],
                'criticality' => ['required', 'integer', 'between:1,5'],
                'capacity' => ['nullable', 'integer', 'between:0,10000', 'prohibits:demand'],
                'demand' => ['nullable', 'integer', 'between:0,10000', 'prohibits:capacity'],
                'unit' => ['nullable', Rule::in([GraphCatalog::UNIT])],
                'attributes' => ['present', 'array', 'max:16'],
            ]);

            $hasQuantity = ($data['capacity'] ?? null) !== null || ($data['demand'] ?? null) !== null;
            if ($hasQuantity !== (($data['unit'] ?? null) !== null)) {
                throw ValidationException::withMessages(['unit' => 'A unit is required exactly when capacity or demand is supplied.']);
            }

            $type = $this->store->scoped('entity_types', $org->id)->where('id', $data['entity_type_id'])->firstOrFail();
            $schema = json_decode($type->attribute_schema, true, flags: JSON_THROW_ON_ERROR);
            $attributes = $this->attributes($data['attributes'], $schema);
            $this->store->upsert('entities', $org->id, $data['id'] ?? null, [
                'capacity' => $data['capacity'] ?? null,
                'demand' => $data['demand'] ?? null,
                'unit' => $data['unit'] ?? null,
                'attributes' => json_encode((object) $attributes, JSON_THROW_ON_ERROR),
            ] + Arr::except($data, ['id']));

            return true;
        });

        return $this->redirect($org);
    }

    public function saveRelationship(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $this->store->change($org->id, function () use ($request, $org): bool {
            $data = $request->validate([
                'id' => ['nullable', 'uuid'],
                'type_id' => ['required', 'uuid', Rule::exists('relationship_types', 'id')->where('org_id', $org->id)],
                'provider_id' => ['required', 'uuid', Rule::exists('entities', 'id')->where('org_id', $org->id)],
                'dependent_id' => ['required', 'uuid', 'different:provider_id', Rule::exists('entities', 'id')->where('org_id', $org->id)],
                'group_code' => ['nullable', 'string', 'max:40', self::CODE],
                'semantics' => ['nullable', Rule::in(['ALL', 'ANY', 'THRESHOLD'])],
                'qualifications' => ['present', 'array', 'max:16'],
                'qualifications.*' => ['required', 'string', 'max:40', 'distinct', self::CODE],
                'pair_limit' => ['nullable', 'integer', 'between:0,10000'],
                'remove_empty_group' => ['sometimes', 'boolean'],
            ]);

            $type = $this->store->scoped('relationship_types', $org->id)->where('id', $data['type_id'])->firstOrFail();
            $oldEdge = isset($data['id'])
                ? $this->store->scoped('relationships', $org->id)->where('id', $data['id'])->firstOrFail()
                : null;
            $groupId = $this->groupId($org->id, $type->kind, $data);

            $this->store->upsert('relationships', $org->id, $data['id'] ?? null, [
                'group_id' => $groupId,
                'pair_limit' => $data['pair_limit'] ?? null,
            ] + Arr::only($data, ['type_id', 'provider_id', 'dependent_id']));

            $oldGroupId = $oldEdge?->group_id;
            if (($data['remove_empty_group'] ?? false) && $oldGroupId !== null && $oldGroupId !== $groupId) {
                $this->deleteEmptyGroup($org->id, $oldGroupId);
            }

            return true;
        });

        return $this->redirect($org);
    }

    public function remove(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $data = $request->validate([
            'id' => ['required', 'uuid'],
            'record' => ['required', Rule::in(['entity', 'relationship'])],
            'remove_empty_group' => ['sometimes', 'boolean'],
        ]);
        $removeGroups = (bool) ($data['remove_empty_group'] ?? false);
        $this->store->change($org->id, function () use ($org, $data, $removeGroups): bool {
            if ($data['record'] === 'relationship') {
                $this->store->removeRelationship($org->id, $data['id'], $removeGroups);

                return true;
            }

            $entity = $this->store->scoped('entities', $org->id)->where('id', $data['id']);
            $entity->firstOrFail();
            $incident = $this->store->scoped('relationships', $org->id)
                ->where(fn ($query) => $query->where('provider_id', $data['id'])->orWhere('dependent_id', $data['id']))
                ->pluck('id');
            if ($incident->isNotEmpty() && ! $removeGroups) {
                throw ValidationException::withMessages(['graph' => 'Confirm removal of the listed incident relationships and empty groups first.']);
            }

            foreach ($incident as $edgeId) {
                $this->store->removeRelationship($org->id, $edgeId, true);
            }
            $entity->delete();

            return true;
        });

        return $this->redirect($org);
    }

    /** @param array<string, mixed> $data */
    private function groupId(string $orgId, string $kind, array $data): ?string
    {
        $code = $data['group_code'] ?? null;
        $semantics = $data['semantics'] ?? null;
        $qualifications = $data['qualifications'];
        if (! in_array($kind, ['operational', 'allocation'], true)) {
            if ($code !== null || $semantics !== null || $qualifications !== [] || isset($data['pair_limit'])) {
                throw ValidationException::withMessages(['group_code' => 'Context relationships do not accept group or allocation settings.']);
            }

            return null;
        }

        if ($code === null || ($kind === 'allocation' && $semantics !== 'THRESHOLD')
            || ($kind === 'operational' && (! in_array($semantics, ['ALL', 'ANY'], true) || $qualifications !== []))) {
            throw ValidationException::withMessages(['group_code' => 'Choose a group code and compatible dependency semantics.']);
        }

        sort($qualifications, SORT_STRING);
        $requirements = $qualifications === [] ? [] : ['qualifications' => $qualifications];
        $existing = $this->store->scoped('dependency_groups', $orgId)
            ->where('dependent_id', $data['dependent_id'])->where('code', $code)->first();
        if ($existing !== null) {
            if ($existing->semantics !== $semantics
                || json_decode($existing->requirements, true, flags: JSON_THROW_ON_ERROR) !== $requirements) {
                throw ValidationException::withMessages(['group_code' => 'An existing group has different semantics or qualifications.']);
            }

            return $existing->id;
        }

        return $this->store->insert('dependency_groups', $orgId, [
            'dependent_id' => $data['dependent_id'], 'code' => $code, 'semantics' => $semantics,
            'requirements' => json_encode((object) $requirements, JSON_THROW_ON_ERROR),
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @param  array<string, array{type: string, required: bool}>  $schema
     * @return array<string, mixed>
     */
    private function attributes(array $attributes, array $schema): array
    {
        if (array_diff_key($attributes, $schema) !== []) {
            throw ValidationException::withMessages(['attributes' => 'This entity type does not accept one or more submitted attributes.']);
        }

        foreach ($schema as $key => $descriptor) {
            if ($descriptor['type'] !== 'codes') {
                throw ValidationException::withMessages(['attributes' => 'This graph attribute descriptor is unsupported.']);
            }

            Validator::validate(['values' => $attributes[$key] ?? null], [
                'values' => [$descriptor['required'] ? 'required' : 'nullable', 'array', 'max:16'],
                'values.*' => ['required', 'string', 'max:40', 'distinct', self::CODE],
            ], [], ['values' => $key, 'values.*' => $key]);
            if (isset($attributes[$key])) {
                $attributes[$key] = array_values($attributes[$key]);
                sort($attributes[$key], SORT_STRING);
            }
        }

        return $attributes;
    }

    private function deleteEmptyGroup(string $orgId, string $groupId): void
    {
        if (! $this->store->scoped('relationships', $orgId)->where('group_id', $groupId)->exists()) {
            $this->store->scoped('dependency_groups', $orgId)->where('id', $groupId)->delete();
        }
    }

    private function organization(Request $request, string $ability = 'update'): Organization
    {
        $org = $request->attributes->get('organization');
        abort_unless($org instanceof Organization, 404);
        Gate::authorize($ability, $org);

        return $org;
    }

    private function redirect(Organization $org): RedirectResponse
    {
        return to_route('organizations.graph', $org);
    }
}
