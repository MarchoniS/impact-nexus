<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\User;
use App\Services\Simulation\RunCoordinator;
use App\Services\Simulation\SnapshotStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NexusSimulationController extends Controller
{
    public function __construct(private RunCoordinator $runs, private SnapshotStore $snapshots) {}

    public function index(Request $request): Response
    {
        $org = $this->organization($request, 'view');
        $runId = $request->query('run');
        $selected = null;

        if ($runId !== null) {
            abort_unless(is_string($runId) && Str::isUuid($runId), 404);
            $run = $this->runs->runs($org->id)->where('id', $runId)->firstOrFail();
            $snapshot = $this->snapshots->forRun($org->id, $run->snapshot_id);
            $payload = DB::table('simulation_results')->where('org_id', $org->id)->where('run_id', $runId)->value('payload');
            $scenario = json_decode($run->frozen_scenario, true, flags: JSON_THROW_ON_ERROR);
            $groups = json_decode($snapshot->payload, true, flags: JSON_THROW_ON_ERROR)['groups'];
            $selected = [
                'id' => $run->id, 'scenario' => $scenario['name'], 'state' => $run->state, 'error' => $run->error_code,
                'snapshot_id' => $snapshot->id, 'revision' => $snapshot->graph_revision,
                'can_retry' => $run->attempt < 3 && ($run->state === 'pending'
                    || ($run->state === 'running' && now()->greaterThanOrEqualTo($run->lease_until))),
                'labels' => json_decode($snapshot->labels, flags: JSON_THROW_ON_ERROR),
                'group_rules' => (object) array_column($groups, 'semantics', 'id'),
                'result' => $payload === null ? null : json_decode($payload, flags: JSON_THROW_ON_ERROR),
            ];
        }

        return Inertia::render('organizations/simulations', [
            'organization' => $org->summary(),
            'targets' => DB::table('entities')->where('org_id', $org->id)->where('state', 'running')->orderBy('label')->orderBy('id')->get(['id', 'label']),
            'history' => $this->runs->runs($org->id)
                ->join('scenarios as scenario', function ($join): void {
                    $join->on('simulation_runs.scenario_id', '=', 'scenario.id')
                        ->on('simulation_runs.org_id', '=', 'scenario.org_id');
                })
                ->orderByDesc('simulation_runs.created_at')->orderByDesc('simulation_runs.id')->limit(20)
                ->get(['simulation_runs.id', 'simulation_runs.state', 'scenario.name']),
            'selected' => $selected,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $org = $this->organization($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'action' => ['required', 'in:set_unavailable'],
            'targets' => ['required', 'array', 'list', 'min:1', 'max:25'],
            'targets.*' => ['required', 'uuid', 'distinct:ignore_case'],
            'idempotency_key' => ['required', 'uuid'],
        ]);
        $id = $this->runs->submit($org->id, $this->actor($request), strtolower($data['idempotency_key']),
            $data['name'], array_map('strtolower', array_values($data['targets'])));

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
