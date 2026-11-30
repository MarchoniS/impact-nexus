<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Services\Simulation\RecoveryCoordinator;
use App\Services\Simulation\SnapshotStore;
use App\Services\Simulation\StudioView;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use stdClass;

class DecisionComparisonController extends Controller
{
    public function __construct(private RecoveryCoordinator $recovery, private SnapshotStore $snapshots, private StudioView $studio) {}

    public function show(Request $request): Response
    {
        $org = $this->organization($request, 'view');
        $data = $request->validate([
            'runs' => ['nullable', 'array', 'list', 'max:4'],
            'runs.*' => ['required', 'uuid', 'distinct:ignore_case'],
        ]);
        $ids = array_map('strtolower', $data['runs'] ?? []);
        $latest = $this->recovery->completedRuns($org->id)->orderByDesc('run.created_at')->orderByDesc('run.id')->limit(50)
            ->select(['run.id', 'run.snapshot_id', 'run.engine_version'])->selectRaw("run.frozen_scenario ->> 'name' AS name")->get()->all();
        $selected = $this->recovery->completedRuns($org->id)->whereIn('run.id', $ids)
            ->get(['run.id', 'run.snapshot_id', 'run.engine_version', 'run.frozen_scenario', 'result.payload'])->keyBy('id');
        abort_unless($selected->count() === count($ids), 404);
        $options = array_map(static fn (stdClass $row): array => [
            'id' => $row->id, 'snapshot_id' => $row->snapshot_id, 'engine_version' => $row->engine_version,
            'name' => $row->name,
        ], $latest);
        $anchor = $selected->get($ids[0] ?? '');
        $source = $anchor === null ? null : $this->snapshots->forRun($org->id, $anchor->snapshot_id);
        $snapshot = $source === null ? null : json_decode($source->payload, flags: JSON_THROW_ON_ERROR);
        $optionsById = array_column($options, null, 'id');
        $runs = [];
        foreach ($ids as $id) {
            $row = $selected[$id];
            $scenario = json_decode($row->frozen_scenario, true, flags: JSON_THROW_ON_ERROR);
            $compatible = $row->snapshot_id === $anchor->snapshot_id && $row->engine_version === $anchor->engine_version;
            $option = ['id' => $id, 'name' => $scenario['name'], 'snapshot_id' => $row->snapshot_id, 'engine_version' => $row->engine_version];
            $optionsById[$id] ??= $option;
            $runs[] = $option + ['compatible' => $compatible, 'description' => $scenario['description'] ?? null,
                'targets' => array_merge(...array_column($scenario['events'], 'entity_ids')),
                'result' => $compatible ? json_decode($row->payload, flags: JSON_THROW_ON_ERROR) : null];
        }
        $recoveries = $anchor === null ? [] : $this->recovery->plans($org->id, $anchor->id)
            ->orderByDesc('created_at')->orderByDesc('id')->limit(10)->get(['id', 'label', 'state', 'budget_minor', 'actions', 'result'])
            ->map(fn (stdClass $row): array => ['id' => $row->id, 'label' => $row->label, 'state' => $row->state,
                'budget_minor' => $row->budget_minor, 'actions' => json_decode($row->actions, flags: JSON_THROW_ON_ERROR),
                'result' => $row->result === null ? null : json_decode($row->result, flags: JSON_THROW_ON_ERROR)])->all();

        return Inertia::render('organizations/decision-comparison', [
            'organization' => $org->summary(), 'options' => array_values($optionsById), 'runs' => $runs,
            'graph' => $source === null ? null : $this->studio->frozen($source),
            'basis' => $snapshot === null ? null : ['rule' => $snapshot->rule->version, 'horizon' => $snapshot->horizon_days,
                'currency' => $snapshot->currency, 'hash' => $source->hash],
            'offers' => $anchor?->engine_version === config()->string('nexus.engine.version') ? $snapshot->rule->recovery_catalog : [],
            'recoveries' => $recoveries,
        ]);
    }

    public function evaluate(Request $request): RedirectResponse
    {
        $org = $this->organization($request, 'update');
        $runId = $request->route('run');
        abort_unless(is_string($runId) && Str::isUuid($runId), 404);
        $data = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'idempotency_key' => ['required', 'uuid'],
            'budget_minor' => ['nullable', 'integer', 'min:0', 'max:9007199254740991'],
            'runs' => ['nullable', 'array', 'list', 'max:4'],
            'runs.*' => ['required', 'uuid', 'distinct:ignore_case'],
            'actions' => ['required', 'array', 'list', 'min:1', 'max:4'],
            'actions.*' => ['required', 'array:action_id,quantity'],
            'actions.*.action_id' => ['required', 'uuid', 'distinct:ignore_case'],
            'actions.*.quantity' => ['required', 'integer', 'between:1,10000'],
        ]);
        $actions = array_map(static fn (array $action): array => [
            'action_id' => strtolower($action['action_id']), 'quantity' => (int) $action['quantity'],
        ], array_values($data['actions']));
        $this->recovery->submit($org->id, $request->user()->id, strtolower($runId), strtolower($data['idempotency_key']),
            $data['label'], $actions, isset($data['budget_minor']) ? (int) $data['budget_minor'] : null);

        $ids = array_map('strtolower', $data['runs'] ?? []);
        $runId = strtolower($runId);
        $selection = ($ids[0] ?? null) === $runId ? $ids : [$runId];

        return to_route('organizations.decisions', ['organization' => $org, 'runs' => $selection]);
    }

    private function organization(Request $request, string $ability): Organization
    {
        $org = $request->attributes->get('organization');
        abort_unless($org instanceof Organization, 404);
        Gate::authorize($ability, $org);

        return $org;
    }
}
