<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\User;
use App\Services\Simulation\RunCoordinator;
use App\Services\Simulation\SnapshotStore;
use App\Services\Simulation\StudioView;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NexusSimulationController extends Controller
{
    public function __construct(private RunCoordinator $runs, private SnapshotStore $snapshots, private StudioView $view) {}

    public function index(Request $request): Response
    {
        $org = $this->organization($request, 'view');
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', 'in:pending,running,completed,failed'],
            'page' => ['nullable', 'integer', 'between:1,100000'],
            'copy' => ['nullable', 'boolean'],
        ]);
        $runId = $this->queryId($request, 'run');
        $snapshotId = $this->queryId($request, 'snapshot');
        $selected = null;
        if ($runId !== null) {
            $run = $this->runs->runs($org->id)->where('id', $runId)
                ->select('simulation_runs.*')
                ->addSelect(['result_payload' => DB::table('simulation_results')->select('payload')
                    ->whereColumn('simulation_results.org_id', 'simulation_runs.org_id')
                    ->whereColumn('simulation_results.run_id', 'simulation_runs.id')])
                ->firstOrFail();
            $snapshotId = $run->snapshot_id;
            $scenario = json_decode($run->frozen_scenario, true, flags: JSON_THROW_ON_ERROR);
            $selected = [
                'id' => $run->id, 'scenario' => $scenario['name'], 'state' => $run->state, 'error' => $run->error_code,
                'snapshot_id' => $snapshotId, 'description' => $scenario['description'] ?? null,
                'targets' => array_merge(...array_column($scenario['events'], 'entity_ids')),
                'engine_version' => $run->engine_version,
                'can_retry' => $run->created_by === $this->actor($request) && $run->attempt < 3
                    && ($run->state === 'pending' || ($run->state === 'running' && now()->greaterThanOrEqualTo($run->lease_until))),
                'result' => $run->result_payload === null ? null : json_decode($run->result_payload, flags: JSON_THROW_ON_ERROR),
            ];
        }
        if ($snapshotId === null) {
            $graph = $this->view->live($org->id);
        } else {
            $snapshot = $this->snapshots->forRun($org->id, $snapshotId);
            $graph = $this->view->frozen($snapshot);
            if ($selected !== null) {
                $selected['labels'] = json_decode($snapshot->labels, flags: JSON_THROW_ON_ERROR);
                $selected['revision'] = $snapshot->graph_revision;
            }
        }

        $search = $validated['q'] ?? '';
        $status = $validated['status'] ?? '';
        $history = $this->runs->runs($org->id)
            ->join('scenarios as scenario', function ($join): void {
                $join->on('simulation_runs.scenario_id', '=', 'scenario.id')
                    ->on('simulation_runs.org_id', '=', 'scenario.org_id');
            })
            ->leftJoin('simulation_results as result', function ($join): void {
                $join->on('simulation_runs.id', '=', 'result.run_id')
                    ->on('simulation_runs.org_id', '=', 'result.org_id');
            })
            ->when($search !== '', fn ($query) => $query->whereRaw('strpos(lower(scenario.name), lower(?)) > 0', [$search]))
            ->when($status !== '', fn ($query) => $query->where('simulation_runs.state', $status))
            ->orderByDesc('simulation_runs.created_at')->orderByDesc('simulation_runs.id')
            ->select(['simulation_runs.id', 'simulation_runs.state', 'simulation_runs.snapshot_id',
                'simulation_runs.created_at', 'simulation_runs.finished_at', 'simulation_runs.engine_version', 'scenario.name'])
            ->selectRaw("result.payload #> '{outcome,pools,0,covered_ratio}' as coverage")
            ->paginate(10);
        $rows = $history->getCollection()->map(function ($row): object {
            $row->created_at = Carbon::parse($row->created_at)->toIso8601String();
            $row->finished_at = $row->finished_at === null ? null : Carbon::parse($row->finished_at)->toIso8601String();
            $row->coverage = $row->coverage === null ? null : json_decode($row->coverage, flags: JSON_THROW_ON_ERROR);

            return $row;
        });

        return Inertia::render('organizations/simulations', [
            'organization' => $org->summary(),
            'source' => $graph,
            'snapshots' => DB::table('snapshots')->where('org_id', $org->id)
                ->orderByDesc('created_at')->orderByDesc('id')->limit(50)->get(['id', 'graph_revision']),
            'history' => $rows,
            'paging' => ['current' => $history->currentPage(), 'last' => $history->lastPage()],
            'filters' => ['q' => $search, 'status' => $status],
            'selected' => $selected,
            'duplicate' => $selected !== null && $request->boolean('copy'),
        ]);
    }

    public function capture(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $id = DB::transaction(function () use ($org): string {
            $revision = DB::table('organizations')->where('id', $org->id)->lockForUpdate()->firstOrFail()->graph_revision;

            return $this->snapshots->capture($org->id, $revision, config()->string('nexus.engine.version'));
        });

        return to_route('organizations.simulations', ['organization' => $org, 'snapshot' => $id]);
    }

    public function store(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $ordered = $request->has('events');
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'snapshot_id' => ['nullable', 'uuid'],
            'action' => ['required_without:events', 'prohibits:events', 'in:set_unavailable'],
            'targets' => ['required_without:events', 'prohibits:events', 'array', 'list', 'min:1', 'max:25'],
            'targets.*' => ['required', 'uuid', 'distinct:ignore_case'],
            'events' => ['required_without:targets', 'array', 'list', 'min:1', 'max:20'],
            'events.*' => ['required', 'array:action,entity_id'],
            'events.*.action' => ['required', 'in:set_unavailable'],
            'events.*.entity_id' => ['required', 'uuid', 'distinct:ignore_case'],
            'idempotency_key' => ['required', 'uuid'],
        ]);
        $targets = $ordered ? array_column($data['events'], 'entity_id') : array_values($data['targets']);
        $snapshotId = isset($data['snapshot_id']) ? strtolower($data['snapshot_id']) : null;
        $id = $this->runs->submit($org->id, $this->actor($request), strtolower($data['idempotency_key']),
            $data['name'], array_map('strtolower', $targets), $snapshotId, $data['description'] ?? null, $ordered);

        return to_route('organizations.simulations', ['organization' => $org, 'run' => $id]);
    }

    public function retry(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $run = $request->route('run');
        abort_unless(is_string($run) && Str::isUuid($run), 404);
        $this->runs->execute($org->id, $this->actor($request), $run);

        return to_route('organizations.simulations', ['organization' => $org, 'run' => $run]);
    }

    private function queryId(Request $request, string $name): ?string
    {
        $id = $request->query($name);
        abort_unless($id === null || (is_string($id) && Str::isUuid($id)), 404);

        return $id === null ? null : strtolower($id);
    }

    private function organization(Request $request, string $ability = 'update'): Organization
    {
        $org = $request->attributes->get('organization');
        abort_unless($org instanceof Organization, 404);
        Gate::authorize($ability, $org);

        return $org;
    }

    private function actor(Request $request): int
    {
        $user = $request->user();
        abort_unless($user instanceof User, 404);

        return $user->id;
    }
}
