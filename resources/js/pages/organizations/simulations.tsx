import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock3,
    FlaskConical,
} from 'lucide-react';
import { useState } from 'react';
import ImpactIntelligence, {
    percent,
} from '@/components/studio/impact-intelligence';
import ScenarioBuilder, {
    selectStyle,
} from '@/components/studio/scenario-builder';
import SimulationGraph from '@/components/studio/simulation-graph';
import type { Phase, Selection } from '@/components/studio/simulation-graph';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { decisions, graph, simulations } from '@/routes/organizations';
import { retry } from '@/routes/organizations/simulations';
import type { Segment, StudioProps } from '@/types/studio';

const errorMessages: Record<string, string> = {
    invalid_input:
        'The engine rejected the saved inputs. Review the scenario and capture a compatible graph.',
    unsupported_cycle:
        'The snapshot contains an operational cycle. Resolve it in Nexus Graph and capture a new snapshot.',
    unsupported_allocation_feedback:
        'The graph feeds an allocation participant from a downstream consumer. Adjust the graph and capture it again.',
    unsupported_rule:
        'The snapshot uses unsupported rules. Capture a compatible graph.',
    version_mismatch:
        'The engine version changed. Capture a snapshot using the current engine.',
    payload_too_large: 'The captured graph exceeds the engine request limit.',
    result_too_large:
        'The result exceeds the response limit. Try a smaller graph.',
    deadline_exceeded:
        'The engine reached its time limit. Try a smaller graph or scenario.',
    engine_busy:
        'The engine is busy. Duplicate the scenario to start a new run when capacity is available.',
    engine_unavailable:
        'The engine could not be reached. Once the service is available, duplicate this scenario to retry.',
    invalid_response:
        'The engine result failed validation. Check service readiness before starting a new run.',
};

function History({
    organization,
    source,
    selected,
    history,
    filters,
    paging,
}: StudioProps) {
    const [search, setSearch] = useState(filters.q);
    const [state, setState] = useState(filters.status);
    const anchor = '#simulation-history';
    const context = selected
        ? { run: selected.id }
        : source.id
          ? { snapshot: source.id }
          : {};
    const query = (page: number) => ({
        ...context,
        q: filters.q || undefined,
        status: filters.status || undefined,
        page,
    });
    return (
        <section
            id="simulation-history"
            aria-labelledby="history-heading"
            className="space-y-4 rounded-xl border bg-card p-4 text-card-foreground"
        >
            <h2 id="history-heading" className="text-base font-semibold">
                Simulation history
            </h2>
            <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    router.visit(
                        simulations.url(organization.id, {
                            query: {
                                ...context,
                                q: search || undefined,
                                status: state || undefined,
                            },
                        }) + anchor,
                        { preserveScroll: true },
                    );
                }}
            >
                <div className="grid gap-1.5">
                    <Label htmlFor="studio-history-search">
                        Scenario search
                    </Label>
                    <Input
                        type="search"
                        id="studio-history-search"
                        value={search}
                        maxLength={120}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="studio-history-status">Run status</Label>
                    <select
                        className={selectStyle}
                        id="studio-history-status"
                        value={state}
                        onChange={(event) => setState(event.target.value)}
                    >
                        <option value="">All statuses</option>
                        {['pending', 'running', 'completed', 'failed'].map(
                            (value) => (
                                <option key={value} value={value}>
                                    {value}
                                </option>
                            ),
                        )}
                    </select>
                </div>
                <Button type="submit" variant="outline">
                    Filter history
                </Button>
            </form>
            {history.length ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs text-muted-foreground">
                            <tr>
                                {[
                                    'Scenario',
                                    'Status',
                                    'Run',
                                    'Snapshot',
                                    'Executed',
                                    'Engine',
                                    'Outcome coverage',
                                    'Action',
                                ].map((name) => (
                                    <th
                                        key={name}
                                        scope="col"
                                        className="p-2 whitespace-nowrap"
                                    >
                                        {name}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {history.map((row) => (
                                <tr key={row.id}>
                                    <th
                                        scope="row"
                                        className="max-w-64 p-2 font-medium wrap-anywhere"
                                    >
                                        {row.name}
                                    </th>
                                    <td className="p-2 capitalize">
                                        {row.state}
                                    </td>
                                    <td
                                        className="p-2 font-mono text-xs"
                                        title={row.id}
                                    >
                                        {row.id.slice(0, 8)}
                                    </td>
                                    <td
                                        className="p-2 font-mono text-xs"
                                        title={row.snapshot_id}
                                    >
                                        {row.snapshot_id.slice(0, 8)}
                                    </td>
                                    <td className="p-2 whitespace-nowrap">
                                        <time
                                            dateTime={
                                                row.finished_at ??
                                                row.created_at
                                            }
                                        >
                                            {new Intl.DateTimeFormat(
                                                undefined,
                                                {
                                                    dateStyle: 'medium',
                                                    timeStyle: 'short',
                                                    timeZone: 'UTC',
                                                },
                                            ).format(
                                                new Date(
                                                    row.finished_at ??
                                                        row.created_at,
                                                ),
                                            )}{' '}
                                            UTC
                                        </time>
                                    </td>
                                    <td className="p-2">
                                        {row.engine_version}
                                    </td>
                                    <td className="p-2">
                                        {percent(row.coverage)}
                                    </td>
                                    <td className="p-2">
                                        <Link
                                            className="text-primary underline"
                                            aria-label={`Open run ${row.name}`}
                                            href={simulations(organization.id, {
                                                query: { run: row.id },
                                            })}
                                        >
                                            Open
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">
                    {filters.q || filters.status
                        ? 'No runs match these filters.'
                        : 'Completed and failed runs will appear here.'}
                </p>
            )}
            {(paging.last > 1 || paging.current > 1) && (
                <nav
                    aria-label="History pages"
                    className="flex flex-wrap items-center gap-3 text-sm"
                >
                    {paging.current > 1 && (
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={
                                    simulations.url(organization.id, {
                                        query: query(paging.current - 1),
                                    }) + anchor
                                }
                                preserveScroll
                            >
                                Previous page
                            </Link>
                        </Button>
                    )}
                    <span>
                        Page {paging.current} of {paging.last}
                    </span>
                    {paging.current < paging.last && (
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={
                                    simulations.url(organization.id, {
                                        query: query(paging.current + 1),
                                    }) + anchor
                                }
                                preserveScroll
                            >
                                Next page
                            </Link>
                        </Button>
                    )}
                </nav>
            )}
        </section>
    );
}

function Workspace(props: StudioProps) {
    const { organization, source, selected } = props;
    const [selection, setSelection] = useState<Selection>(null);
    const [path, setPath] = useState<Segment[]>([]);
    const [phase, setPhase] = useState<Phase>('outcome');
    const [submitting, setSubmitting] = useState(false);
    const retryForm = useForm({});
    const status =
        submitting || retryForm.processing
            ? 'Submitting'
            : (selected?.state ?? 'Ready');
    const statusIcon =
        status === 'completed' ? (
            <CheckCircle2 aria-hidden="true" />
        ) : status === 'failed' ? (
            <AlertCircle aria-hidden="true" />
        ) : (
            <Clock3 aria-hidden="true" />
        );
    function select(next: Selection) {
        setSelection(next);
        const match =
            next?.kind === 'entity'
                ? (selected?.result?.direct_impacts.find(
                      ({ entity_id }) => entity_id === next.id,
                  ) ??
                  selected?.result?.indirect_impacts.find(
                      ({ entity_id }) => entity_id === next.id,
                  ))
                : undefined;
        setPath(match?.paths[0] ?? []);
    }
    return (
        <>
            <div className="rounded-xl border bg-card p-4 text-card-foreground">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                        role="status"
                        className="flex min-w-0 items-center gap-2 text-sm capitalize [&>svg]:size-4"
                    >
                        {statusIcon}
                        <span className="font-medium">{status}</span>
                        {selected && (
                            <span className="border-l pl-2 wrap-anywhere normal-case">
                                {selected.scenario}
                            </span>
                        )}
                    </div>
                    {selected && (
                        <p className="text-xs text-muted-foreground">
                            Revision {source.revision} · Engine{' '}
                            {selected.engine_version}
                        </p>
                    )}
                    {selected?.state === 'running' && (
                        <Button size="sm" variant="outline" asChild>
                            <Link
                                href={simulations(organization.id, {
                                    query: { run: selected.id },
                                })}
                                preserveScroll
                            >
                                Refresh status
                            </Link>
                        </Button>
                    )}
                    {selected?.can_retry && (
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={retryForm.processing}
                            onClick={() =>
                                retryForm.post(
                                    retry.url({
                                        organization: organization.id,
                                        run: selected.id,
                                    }),
                                    { preserveScroll: true },
                                )
                            }
                        >
                            Retry interrupted run
                        </Button>
                    )}
                </div>
                {selected?.error && (
                    <p
                        role="alert"
                        className="mt-2 text-sm text-destructive-foreground"
                    >
                        {errorMessages[selected.error] ??
                            'This run failed. Review the saved scenario before starting a new run.'}
                    </p>
                )}
                {selected && (
                    <details className="mt-2 text-xs text-muted-foreground">
                        <summary className="cursor-pointer">
                            Run and snapshot IDs
                        </summary>
                        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-2">
                            <dt>Run</dt>
                            <dd className="font-mono break-all">
                                {selected.id}
                            </dd>
                            <dt>Snapshot</dt>
                            <dd className="font-mono break-all">
                                {selected.snapshot_id}
                            </dd>
                        </dl>
                    </details>
                )}
            </div>
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(13rem,1fr)_minmax(20rem,2fr)] xl:grid-cols-[minmax(13rem,1fr)_minmax(19rem,1.8fr)_minmax(17rem,1.25fr)]">
                <ScenarioBuilder
                    organization={organization}
                    source={source}
                    snapshots={props.snapshots}
                    selected={selected}
                    duplicate={props.duplicate}
                    inspect={(id) => select({ kind: 'entity', id })}
                    onSubmitting={setSubmitting}
                />
                <SimulationGraph
                    source={source}
                    result={selected?.result ?? null}
                    selected={selection}
                    select={select}
                    path={path}
                    phase={phase}
                    setPhase={setPhase}
                />
                <ImpactIntelligence
                    source={source}
                    result={selected?.result ?? null}
                    selection={selection}
                    select={select}
                    path={path}
                    setPath={setPath}
                />
            </div>
        </>
    );
}

export default function ImpactStudio(props: StudioProps) {
    return (
        <div className="impact-studio mx-auto w-full max-w-[112rem] space-y-4 p-4 lg:p-6">
            <Head title="Impact Studio" />
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                    <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
                        <FlaskConical
                            className="size-6 text-primary"
                            aria-hidden="true"
                        />
                        Impact Studio
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {props.organization.name}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link href={graph(props.organization.id)}>
                            <ArrowLeft /> Nexus Graph
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                        <Link
                            href={decisions(props.organization.id, {
                                query:
                                    props.selected?.state === 'completed'
                                        ? { runs: [props.selected.id] }
                                        : {},
                            })}
                        >
                            Compare decisions
                        </Link>
                    </Button>
                </div>
            </header>
            <nav
                aria-label="Studio sections"
                className="flex flex-wrap gap-x-4 gap-y-2 text-sm"
            >
                <a href="#scenario-builder" className="text-primary underline">
                    Scenario
                </a>
                <a href="#simulation-graph" className="text-primary underline">
                    Graph
                </a>
                <a
                    href="#impact-intelligence"
                    className="text-primary underline"
                >
                    Impact
                </a>
                <a
                    href="#simulation-history"
                    className="text-primary underline"
                >
                    History
                </a>
            </nav>
            <Workspace
                key={
                    props.organization.id +
                    ':' +
                    (props.selected?.id ?? props.source.id ?? 'live') +
                    (props.duplicate ? ':copy' : '')
                }
                {...props}
            />
            <History
                key={props.filters.q + ':' + props.filters.status}
                {...props}
            />
        </div>
    );
}
