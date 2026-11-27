import { Head, Link, useForm } from '@inertiajs/react';
import { FlaskConical } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { graph, simulations } from '@/routes/organizations';
import { retry, store } from '@/routes/organizations/simulations';
import type { Organization } from '@/types/workspace';

type RunState = 'pending' | 'running' | 'completed' | 'failed';
type Ratio = { numerator: number; denominator: number };
type EntityMetric = {
    entity_id: string;
    state: 'running' | 'degraded' | 'unavailable';
    demand: number | null;
    served: number | null;
    shortage: number | null;
};
type Metrics = {
    pools: {
        unit: 'periods-per-week';
        demand: number;
        served: number;
        uncovered: number;
        covered_ratio: Ratio | null;
    }[];
    entities: EntityMetric[];
};
type Impact = {
    entity_id: string;
    before: EntityMetric;
    after: EntityMetric;
    event_refs: string[];
    causes: {
        kind: 'intrinsic' | 'hard_gate' | 'shared_pool';
        group_id: string | null;
        provider_ids: string[];
    }[];
    paths: {
        from_entity_id: string;
        to_entity_id: string;
        relationship_id: string;
    }[][];
    paths_truncated: boolean;
};
type Completed = {
    baseline: Metrics;
    outcome: Metrics;
    direct_impacts: Impact[];
    indirect_impacts: Impact[];
};
type Selected = {
    id: string;
    state: RunState;
    scenario: string;
    error: string | null;
    revision: number;
    snapshot_id: string;
    can_retry: boolean;
    labels: Record<string, string>;
    group_rules: Record<string, 'ALL' | 'ANY' | 'THRESHOLD'>;
    result: Completed | null;
};
type Props = {
    organization: Organization;
    targets: { id: string; label: string }[];
    history: { id: string; state: RunState; name: string }[];
    selected: Selected | null;
};

const errors: Record<string, string> = {
    unsupported_cycle:
        'The captured graph contains an unsupported operational cycle.',
    unsupported_allocation_feedback:
        'The captured graph feeds an allocation participant from another consumer.',
    deadline_exceeded: 'The engine reached its time budget.',
    engine_busy: 'The engine was busy. Start a new run to try again.',
    invalid_response: 'The engine result failed verification.',
    engine_unavailable: 'The engine could not be reached.',
};

const percent = (pair: Ratio | null) =>
    pair === null
        ? 'N/A'
        : `${(Math.floor((pair.numerator * 20_000 + pair.denominator) / (2 * pair.denominator)) / 100).toFixed(2)}%`;

function Outcomes({
    selected,
    result,
}: {
    selected: Selected;
    result: Completed;
}) {
    const label = (id: string) => selected.labels[id] ?? id;
    const baseline = result.baseline.pools[0];
    const outcome = result.outcome.pools[0];
    const shortages = result.outcome.entities.filter(
        ({ shortage }) => (shortage ?? 0) > 0,
    );
    const prior = new Map(
        result.baseline.entities.map((row) => [row.entity_id, row]),
    );
    const impacts = [
        ...result.direct_impacts.map((impact) => ({
            impact,
            category: 'Direct',
        })),
        ...result.indirect_impacts.map((impact) => ({
            impact,
            category: 'Indirect',
        })),
    ];

    return (
        <div className="space-y-5">
            {baseline && outcome ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <caption className="mb-2 text-left font-medium">
                            Weekly capacity
                        </caption>
                        <thead className="text-left text-muted-foreground">
                            <tr>
                                <th scope="col" className="py-2">
                                    Measure
                                </th>
                                <th scope="col">Baseline</th>
                                <th scope="col">Outcome</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {[
                                [
                                    'Required periods',
                                    baseline.demand,
                                    outcome.demand,
                                ],
                                [
                                    'Allocated periods',
                                    baseline.served,
                                    outcome.served,
                                ],
                                [
                                    'Uncovered periods',
                                    baseline.uncovered,
                                    outcome.uncovered,
                                ],
                                [
                                    'Coverage',
                                    percent(baseline.covered_ratio),
                                    percent(outcome.covered_ratio),
                                ],
                            ].map(([name, before, after]) => (
                                <tr key={name}>
                                    <th
                                        scope="row"
                                        className="py-2 text-left font-medium"
                                    >
                                        {name}
                                    </th>
                                    <td>{before}</td>
                                    <td>{after}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {baseline.covered_ratio && outcome.covered_ratio && (
                        <p className="mt-2 text-sm text-muted-foreground">
                            Coverage change:{' '}
                            {(
                                (outcome.covered_ratio.numerator /
                                    outcome.covered_ratio.denominator -
                                    baseline.covered_ratio.numerator /
                                        baseline.covered_ratio.denominator) *
                                100
                            ).toFixed(2)}{' '}
                            percentage points.
                        </p>
                    )}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">
                    This graph has no weekly quantities. Operational
                    consequences are shown below.
                </p>
            )}
            {shortages.length > 0 && (
                <section>
                    <h3 className="font-semibold">Capacity shortages</h3>
                    <ul className="mt-2 space-y-1 text-sm">
                        {shortages.map((item) => (
                            <li key={item.entity_id}>
                                {label(item.entity_id)}: {item.shortage}{' '}
                                uncovered periods (baseline:{' '}
                                {prior.get(item.entity_id)?.shortage ?? 0}).
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <section className="space-y-2">
                <h3 className="font-semibold">Causal explanations</h3>
                {impacts.map(({ impact, category }) => (
                    <details
                        key={impact.entity_id}
                        className="rounded-md border p-3 text-sm"
                    >
                        <summary className="cursor-pointer font-medium">
                            {label(impact.entity_id)} · {category} ·{' '}
                            {impact.before.state} → {impact.after.state}
                        </summary>
                        <div className="mt-3 space-y-2 text-muted-foreground">
                            {impact.event_refs.length > 0 && (
                                <p>
                                    Event: set unavailable on{' '}
                                    {impact.event_refs
                                        .map((ref) =>
                                            label(
                                                ref.slice(ref.indexOf(':') + 1),
                                            ),
                                        )
                                        .join(', ')}
                                    .
                                </p>
                            )}
                            {impact.after.demand !== null && (
                                <p>
                                    {impact.after.served} of{' '}
                                    {impact.after.demand} required periods
                                    allocated. {impact.after.shortage}{' '}
                                    uncovered.
                                </p>
                            )}
                            {impact.causes.map((cause) => (
                                <p key={cause.kind + (cause.group_id ?? '')}>
                                    {cause.kind === 'intrinsic'
                                        ? 'The scenario changed this entity’s intrinsic state.'
                                        : `${selected.group_rules[cause.group_id ?? '']} group · ${cause.kind === 'hard_gate' ? 'availability changed' : 'shared allocation changed'}${cause.provider_ids.length ? ' · ' + cause.provider_ids.map(label).join(', ') : ''}.`}
                                </p>
                            ))}
                            {impact.paths.map((path) => (
                                <p
                                    key={path
                                        .map(
                                            ({ relationship_id }) =>
                                                relationship_id,
                                        )
                                        .join(':')}
                                >
                                    {[
                                        label(path[0].from_entity_id),
                                        ...path.map(({ to_entity_id }) =>
                                            label(to_entity_id),
                                        ),
                                    ].join(' → ')}
                                </p>
                            ))}
                            {impact.paths_truncated && (
                                <p>Showing the first eight traced paths.</p>
                            )}
                        </div>
                    </details>
                ))}
            </section>
        </div>
    );
}

export default function Simulations({
    organization,
    targets,
    history,
    selected,
}: Props) {
    const [filter, setFilter] = useState('');
    const form = useForm({
        name: 'Availability test',
        action: 'set_unavailable',
        targets: [] as string[],
        idempotency_key: '',
    });
    const retryForm = useForm({});
    const labels = new Map(targets.map(({ id, label }) => [id, label]));
    const filterMatches = targets.filter(({ label }) =>
        label.toLowerCase().includes(filter.trim().toLowerCase()),
    );
    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">
            <Head title="Nexus Engine verification" />
            <header className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Nexus Engine verification
                </h1>
                <p className="text-sm text-muted-foreground">
                    {organization.name} · One-week model
                </p>
            </header>

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <section className="space-y-5 rounded-xl border bg-card p-5">
                    <h2 className="font-semibold">New simulation</h2>
                    {targets.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Add running entities or load the synthetic school in{' '}
                            <Link
                                className="text-primary underline"
                                href={graph(organization.id)}
                            >
                                Nexus Graph
                            </Link>
                            .
                        </p>
                    ) : (
                        <form
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                const key =
                                    form.data.idempotency_key ||
                                    crypto.randomUUID();
                                form.setData('idempotency_key', key);
                                form.transform((input) => ({
                                    ...input,
                                    idempotency_key: key,
                                }));
                                form.post(store.url(organization.id), {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        form.reset('idempotency_key'),
                                });
                            }}
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="scenario-name">
                                    Scenario name
                                </Label>
                                <Input
                                    id="scenario-name"
                                    required
                                    maxLength={120}
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData({
                                            ...form.data,
                                            name: event.target.value,
                                            idempotency_key: '',
                                        })
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="scenario-event">Event</Label>
                                <select
                                    id="scenario-event"
                                    value={form.data.action}
                                    onChange={(event) =>
                                        form.setData(
                                            'action',
                                            event.target.value,
                                        )
                                    }
                                    className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                                >
                                    <option value="set_unavailable">
                                        Set unavailable
                                    </option>
                                </select>
                            </div>
                            <fieldset className="space-y-2">
                                <legend className="text-sm font-medium">
                                    Affected entities
                                </legend>
                                <Input
                                    aria-label="Filter entities"
                                    placeholder="Filter by name"
                                    value={filter}
                                    onChange={(event) =>
                                        setFilter(event.target.value)
                                    }
                                />
                                <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-2">
                                    {filterMatches.map(({ id, label }) => (
                                        <label
                                            key={id}
                                            className="flex items-center gap-2 text-sm"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.data.targets.includes(
                                                    id,
                                                )}
                                                disabled={
                                                    !form.data.targets.includes(
                                                        id,
                                                    ) &&
                                                    form.data.targets.length >=
                                                        25
                                                }
                                                onChange={(event) =>
                                                    form.setData({
                                                        ...form.data,
                                                        idempotency_key: '',
                                                        targets: event.target
                                                            .checked
                                                            ? [
                                                                  ...form.data
                                                                      .targets,
                                                                  id,
                                                              ]
                                                            : form.data.targets.filter(
                                                                  (item) =>
                                                                      item !==
                                                                      id,
                                                              ),
                                                    })
                                                }
                                            />
                                            {label}
                                        </label>
                                    ))}
                                    {filterMatches.length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            No entities match.
                                        </p>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {form.data.targets.length}/25 selected
                                    {form.data.targets.length
                                        ? ` · ${form.data.targets.map((id) => labels.get(id)).join(', ')}`
                                        : ''}
                                </p>
                            </fieldset>
                            {Object.entries(form.errors).map(
                                ([key, message]) => (
                                    <InputError key={key} message={message} />
                                ),
                            )}
                            <Button
                                type="submit"
                                disabled={
                                    form.processing ||
                                    form.data.targets.length === 0
                                }
                            >
                                <FlaskConical aria-hidden="true" />
                                {form.processing
                                    ? 'Running…'
                                    : 'Run simulation'}
                            </Button>
                        </form>
                    )}
                    <section className="space-y-2 border-t pt-4">
                        <h2 className="font-semibold">Recent runs</h2>
                        {history.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No runs yet.
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {history.map((run) => (
                                    <li key={run.id}>
                                        <Link
                                            className="text-sm text-primary underline-offset-4 hover:underline"
                                            aria-current={
                                                selected?.id === run.id
                                                    ? 'page'
                                                    : undefined
                                            }
                                            href={simulations(organization.id, {
                                                query: { run: run.id },
                                            })}
                                        >
                                            {run.name} · {run.state}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </section>

                <section className="space-y-4 rounded-xl border bg-card p-5">
                    <h2 className="font-semibold">
                        {selected?.scenario ?? 'Simulation result'}
                    </h2>
                    {selected ? (
                        <>
                            <p className="text-sm break-all text-muted-foreground">
                                Snapshot {selected.snapshot_id} · Revision{' '}
                                {selected.revision}
                            </p>
                            {selected.result ? (
                                <Outcomes
                                    selected={selected}
                                    result={selected.result}
                                />
                            ) : (
                                <div className="space-y-2 text-sm">
                                    <p
                                        role="status"
                                        className={
                                            selected.state === 'failed'
                                                ? 'text-destructive-foreground'
                                                : 'text-muted-foreground'
                                        }
                                    >
                                        {selected.state === 'failed'
                                            ? (errors[selected.error ?? ''] ??
                                              'The simulation could not be completed.')
                                            : `Run ${selected.state}.`}
                                    </p>
                                    {selected.can_retry && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={retryForm.processing}
                                            onClick={() =>
                                                retryForm.post(
                                                    retry.url({
                                                        organization:
                                                            organization.id,
                                                        run: selected.id,
                                                    }),
                                                )
                                            }
                                        >
                                            Retry frozen run
                                        </Button>
                                    )}
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Run a scenario to compare it with its captured
                            baseline.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}
