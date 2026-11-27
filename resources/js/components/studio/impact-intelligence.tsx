import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { selectStyle } from '@/components/studio/scenario-builder';
import { dependencyStatus } from '@/components/studio/simulation-graph';
import type { Selection } from '@/components/studio/simulation-graph';
import type {
    Dependency,
    Ratio,
    Result,
    Segment,
    Source,
} from '@/types/studio';

export function percent(ratio: Ratio | null | undefined): string {
    return ratio
        ? (
              Math.round((ratio.numerator * 10_000) / ratio.denominator) / 100
          ).toFixed(2) + '%'
        : 'N/A';
}
function points(
    before: Ratio | null | undefined,
    after: Ratio | null | undefined,
): string {
    if (!before || !after) return 'N/A';
    const change =
        100 *
        (after.numerator / after.denominator -
            before.numerator / before.denominator);
    return (change > 0 ? '+' : '') + change.toFixed(2) + ' pp';
}
function delta(after: number, before: number): string {
    const change = after - before;
    return (change > 0 ? '+' : '') + change;
}
function Comparison({
    rows,
}: {
    rows: [string, string | number, string | number, string][];
}) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs tabular-nums">
                <thead className="border-b text-muted-foreground">
                    <tr>
                        <th scope="col" className="p-1">
                            Measure
                        </th>
                        <th scope="col" className="p-1">
                            Baseline
                        </th>
                        <th scope="col" className="p-1">
                            Outcome
                        </th>
                        <th scope="col" className="p-1">
                            Change
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rows.map(([name, before, after, change]) => (
                        <tr key={name}>
                            <th scope="row" className="p-1.5 font-medium">
                                {name}
                            </th>
                            <td className="p-1">{before}</td>
                            <td className="p-1">{after}</td>
                            <td className="p-1">{change}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Coverage({ result }: { result: Result }) {
    const { baseline, outcome } = result;
    const running = (data: typeof baseline) =>
        data.entities.filter(({ state }) => state === 'running').length;
    const unavailable = (data: typeof baseline) =>
        data.entities.filter(({ state }) => state === 'unavailable').length;
    const satisfied = (data: typeof baseline) =>
        data.dependency_evaluations.filter((item) => item.satisfied).length;
    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold">Baseline vs outcome</h3>
            {outcome.pools.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    This snapshot has no capacity metrics. Operational states
                    and dependencies are shown below.
                </p>
            )}
            {outcome.pools.map((pool) => {
                const before = baseline.pools.find(
                    ({ unit }) => unit === pool.unit,
                );
                if (!before) return null;
                const providersBefore = before.provider_usage.filter(
                    ({ available }) => available > 0,
                ).length;
                const providersAfter = pool.provider_usage.filter(
                    ({ available }) => available > 0,
                ).length;
                return (
                    <div key={pool.unit} className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground capitalize">
                            {pool.unit.replaceAll('-', ' ')}
                        </p>
                        {(
                            [
                                ['Baseline', before.covered_ratio],
                                ['Outcome', pool.covered_ratio],
                            ] as const
                        ).map(([caption, ratio]) => {
                            return (
                                <div
                                    key={caption}
                                    className="space-y-1 text-xs"
                                >
                                    <div className="flex justify-between gap-2">
                                        <span>{caption} coverage</span>
                                        <span className="font-medium">
                                            {percent(ratio)}
                                        </span>
                                    </div>
                                    {ratio && (
                                        <div
                                            className="h-2 overflow-hidden rounded-full bg-muted"
                                            aria-hidden="true"
                                        >
                                            <div
                                                className="h-full bg-primary"
                                                style={{
                                                    width: percent(ratio),
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {pool.demand === 0 && (
                            <p className="text-xs text-muted-foreground">
                                Coverage is undefined when required demand is
                                zero.
                            </p>
                        )}
                        <Comparison
                            rows={[
                                [
                                    'Coverage',
                                    percent(before.covered_ratio),
                                    percent(pool.covered_ratio),
                                    points(
                                        before.covered_ratio,
                                        pool.covered_ratio,
                                    ),
                                ],
                                [
                                    'Required',
                                    before.demand,
                                    pool.demand,
                                    delta(pool.demand, before.demand),
                                ],
                                [
                                    'Allocated',
                                    before.served,
                                    pool.served,
                                    delta(pool.served, before.served),
                                ],
                                [
                                    'Uncovered',
                                    before.uncovered,
                                    pool.uncovered,
                                    delta(pool.uncovered, before.uncovered),
                                ],
                                [
                                    'Providers with capacity',
                                    providersBefore,
                                    providersAfter,
                                    delta(providersAfter, providersBefore),
                                ],
                            ]}
                        />
                    </div>
                );
            })}
            <Comparison
                rows={[
                    [
                        'Operational entities',
                        running(baseline),
                        running(outcome),
                        delta(running(outcome), running(baseline)),
                    ],
                    [
                        'Unavailable entities',
                        unavailable(baseline),
                        unavailable(outcome),
                        delta(unavailable(outcome), unavailable(baseline)),
                    ],
                    [
                        'Satisfied dependencies',
                        satisfied(baseline),
                        satisfied(outcome),
                        delta(satisfied(outcome), satisfied(baseline)),
                    ],
                ]}
            />
        </div>
    );
}

function DependencyDetails({
    group,
    prior,
    rule,
    label,
}: {
    group: Dependency;
    prior?: Dependency;
    rule?: string;
    label: (id: string) => string;
}) {
    const preserved =
        rule === 'ANY' &&
        prior?.satisfied &&
        group.satisfied &&
        prior.matching_provider_ids.some(
            (id) => !group.matching_provider_ids.includes(id),
        );
    return (
        <div className="space-y-1 rounded-md border p-2 text-xs">
            <p className="font-medium">
                {rule} · {dependencyStatus(group.satisfied, group.allocated)}
                {preserved ? ' · Redundancy preserved' : ''}
            </p>
            <p className="text-muted-foreground">
                Eligible providers ·{' '}
                {group.provider_ids.map(label).join(', ') || 'None'}
            </p>
            <p>
                Functioning providers ·{' '}
                {group.matching_provider_ids.map(label).join(', ') || 'None'}
            </p>
            {group.required !== null && (
                <p>
                    Allocated {group.allocated} of {group.required} required
                </p>
            )}
        </div>
    );
}

function Inspector({
    source,
    result,
    selection,
    path,
    setPath,
}: {
    source: Source;
    result: Result | null;
    selection: Selection;
    path: Segment[];
    setPath: (steps: Segment[]) => void;
}) {
    const labels = new Map(
        source.entities.map((entity) => [entity.id, entity.label]),
    );
    const label = (id: string) => labels.get(id) ?? id;
    const edge =
        selection?.kind === 'relationship'
            ? source.relationships.find(({ id }) => id === selection.id)
            : undefined;
    const node =
        selection?.kind === 'entity'
            ? source.entities.find(({ id }) => id === selection.id)
            : undefined;
    const groups = source.groups.filter(({ id, dependent_id }) =>
        edge ? id === edge.group_id : dependent_id === node?.id,
    );
    const impact = node
        ? (result?.direct_impacts.find(
              ({ entity_id }) => entity_id === node.id,
          ) ??
          result?.indirect_impacts.find(
              ({ entity_id }) => entity_id === node.id,
          ))
        : undefined;
    const before = result?.baseline.entities.find(
        ({ entity_id }) => entity_id === node?.id,
    );
    const after = result?.outcome.entities.find(
        ({ entity_id }) => entity_id === node?.id,
    );
    const entityType = source.entity_types.find(
        ({ id }) => id === node?.type_id,
    );
    const edgeType = source.relationship_types.find(
        ({ id }) => id === edge?.type_id,
    );
    return (
        <section aria-labelledby="causal-heading" className="space-y-3">
            <h3 id="causal-heading" className="text-sm font-semibold">
                Causal path inspector
            </h3>
            {node && (
                <div className="space-y-1 text-sm">
                    <p className="font-semibold" aria-live="polite">
                        {node.label}
                    </p>
                    <p className="text-muted-foreground">
                        {entityType?.label ?? entityType?.code} ·{' '}
                        {before?.state ?? node.state}
                        {after && ' → ' + after.state}
                    </p>
                    {node.capacity !== null && (
                        <p>
                            Configured capacity · {node.capacity}{' '}
                            {node.unit?.replaceAll('-', ' ')}
                        </p>
                    )}
                    {node.demand !== null && (
                        <p>
                            Required · {node.demand}{' '}
                            {node.unit?.replaceAll('-', ' ')}
                        </p>
                    )}
                    {after?.demand != null && before?.demand != null && (
                        <p>
                            Allocated {before.served} → {after.served} ·
                            Uncovered {before.shortage} → {after.shortage}
                        </p>
                    )}
                    {result && (
                        <p className="font-medium">
                            {!impact
                                ? 'Unchanged'
                                : result.direct_impacts.includes(impact)
                                  ? 'Directly modified'
                                  : 'Indirectly affected'}
                        </p>
                    )}
                </div>
            )}
            {edge && (
                <div className="space-y-1 text-sm">
                    <p className="font-semibold" aria-live="polite">
                        {label(edge.provider_id)} → {label(edge.dependent_id)}
                    </p>
                    <p>
                        {edgeType?.label ?? edgeType?.code}
                        {edge.pair_limit !== null &&
                            ' · Pair limit ' + edge.pair_limit}
                    </p>
                </div>
            )}
            {!node && !edge && (
                <p className="text-sm text-muted-foreground">
                    Select an entity or relationship to inspect its evidence.
                </p>
            )}
            {impact && (
                <>
                    {impact.event_refs.length > 0 && (
                        <p className="text-sm">
                            Trigger · Set{' '}
                            {impact.event_refs
                                .map((ref) =>
                                    label(ref.slice(ref.indexOf(':') + 1)),
                                )
                                .join(', ')}{' '}
                            unavailable
                        </p>
                    )}
                    <ul className="list-disc space-y-1 pl-4 text-sm">
                        {impact.causes.map((cause, index) => (
                            <li key={index}>
                                {cause.kind === 'intrinsic'
                                    ? 'The scenario changed this entity’s intrinsic state.'
                                    : cause.kind === 'hard_gate'
                                      ? 'An operational dependency changed satisfaction.'
                                      : 'The shared allocation changed.'}
                                {cause.group_id &&
                                    ' ' +
                                        source.groups.find(
                                            ({ id }) => id === cause.group_id,
                                        )?.semantics +
                                        ' rule.'}
                                {cause.provider_ids.length > 0 &&
                                    ' Providers · ' +
                                        cause.provider_ids
                                            .map(label)
                                            .join(', ') +
                                        '.'}
                            </li>
                        ))}
                    </ul>
                    <ol className="space-y-2">
                        {impact.paths.map((steps, index) => (
                            <li
                                key={steps
                                    .map(
                                        ({ relationship_id }) =>
                                            relationship_id,
                                    )
                                    .join('/')}
                            >
                                <Button
                                    size="sm"
                                    variant={
                                        path === steps ? 'secondary' : 'outline'
                                    }
                                    aria-pressed={path === steps}
                                    onClick={() =>
                                        setPath(path === steps ? [] : steps)
                                    }
                                >
                                    Highlight causal path {index + 1}
                                </Button>
                                <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs text-muted-foreground">
                                    {steps.map((segment) => (
                                        <li key={segment.relationship_id}>
                                            {label(segment.from_entity_id)} →{' '}
                                            {label(segment.to_entity_id)}
                                        </li>
                                    ))}
                                </ol>
                            </li>
                        ))}
                    </ol>
                    {impact.paths.length === 0 &&
                        impact.causes.some(
                            ({ kind }) => kind === 'shared_pool',
                        ) && (
                            <p className="text-xs text-muted-foreground">
                                This effect links through shared allocation.
                                Inspect the provider ledger for the recorded
                                amounts.
                            </p>
                        )}
                    {impact.paths_truncated && (
                        <p className="text-xs text-muted-foreground">
                            The engine capped the paths included in this result.
                        </p>
                    )}
                </>
            )}
            {groups.map((group) => {
                const evaluation = result?.outcome.dependency_evaluations.find(
                    ({ group_id }) => group_id === group.id,
                );
                return evaluation ? (
                    <DependencyDetails
                        key={group.id}
                        group={evaluation}
                        prior={result?.baseline.dependency_evaluations.find(
                            ({ group_id }) => group_id === group.id,
                        )}
                        rule={group.semantics}
                        label={label}
                    />
                ) : (
                    <p key={group.id} className="text-xs text-muted-foreground">
                        {group.semantics} dependency
                    </p>
                );
            })}
        </section>
    );
}

function AllocationInspector({
    source,
    result,
    selection,
}: {
    source: Source;
    result: Result;
    selection: Selection;
}) {
    const [chosen, choose] = useState('');
    const labels = new Map(source.entities.map(({ id, label }) => [id, label]));
    const providers = result.outcome.pools
        .flatMap(({ provider_usage }) => provider_usage)
        .sort((a, b) =>
            (labels.get(a.provider_id) ?? '').localeCompare(
                labels.get(b.provider_id) ?? '',
            ),
        );
    const selectedId = selection?.kind === 'entity' ? selection.id : null;
    const providerId =
        chosen ||
        providers.find(({ provider_id }) => provider_id === selectedId)
            ?.provider_id ||
        providers[0]?.provider_id;
    const provider = providers.find(
        ({ provider_id }) => provider_id === providerId,
    );
    const pool = result.outcome.pools.find(({ provider_usage }) =>
        provider_usage.some(({ provider_id }) => provider_id === providerId),
    );
    const prior = result.baseline.pools
        .find(({ unit }) => unit === pool?.unit)
        ?.provider_usage.find(({ provider_id }) => provider_id === providerId);
    const groupIds = new Set(
        source.groups
            .filter(({ semantics }) => semantics === 'THRESHOLD')
            .map(({ id }) => id),
    );
    const eligible = source.relationships.filter(
        ({ provider_id, group_id }) =>
            provider_id === providerId && group_id && groupIds.has(group_id),
    );
    const dependent = result.outcome.entities.find(
        ({ entity_id, demand }) => entity_id === selectedId && demand !== null,
    );
    const demandGroups = source.groups.filter(
        ({ dependent_id, semantics }) =>
            dependent_id === selectedId && semantics === 'THRESHOLD',
    );
    return (
        <section aria-labelledby="allocation-heading" className="space-y-3">
            <h3 id="allocation-heading" className="text-sm font-semibold">
                Resource allocation
            </h3>
            {dependent && (
                <div className="space-y-1 rounded-md border p-2 text-xs">
                    <p className="font-semibold">
                        {labels.get(dependent.entity_id)} demand
                    </p>
                    <p>
                        {dependent.demand} required · {dependent.served}{' '}
                        allocated · {dependent.shortage} uncovered
                    </p>
                    {demandGroups.map((group) => {
                        const evaluation =
                            result.outcome.dependency_evaluations.find(
                                ({ group_id }) => group_id === group.id,
                            );
                        return (
                            evaluation && (
                                <DependencyDetails
                                    key={group.id}
                                    group={evaluation}
                                    rule={group.semantics}
                                    label={(id) => labels.get(id) ?? id}
                                />
                            )
                        );
                    })}
                </div>
            )}
            {provider && pool && prior ? (
                <>
                    <Label htmlFor="studio-allocation-provider">Provider</Label>
                    <select
                        id="studio-allocation-provider"
                        className={selectStyle}
                        value={providerId}
                        onChange={(event) => choose(event.target.value)}
                    >
                        {providers.map(({ provider_id }) => (
                            <option key={provider_id} value={provider_id}>
                                {labels.get(provider_id)}
                            </option>
                        ))}
                    </select>
                    <p className="text-xs text-muted-foreground capitalize">
                        {pool.unit.replaceAll('-', ' ')}
                    </p>
                    <Comparison
                        rows={[
                            [
                                'Available',
                                prior.available,
                                provider.available,
                                delta(provider.available, prior.available),
                            ],
                            [
                                'Allocated',
                                prior.allocated,
                                provider.allocated,
                                delta(provider.allocated, prior.allocated),
                            ],
                            [
                                'Remaining',
                                prior.available - prior.allocated,
                                provider.available - provider.allocated,
                                delta(
                                    provider.available - provider.allocated,
                                    prior.available - prior.allocated,
                                ),
                            ],
                            [
                                'Utilisation',
                                percent(prior.ratio),
                                percent(provider.ratio),
                                points(prior.ratio, provider.ratio),
                            ],
                        ]}
                    />
                    {eligible.length > 0 && (
                        <Comparison
                            rows={eligible.map((edge) => {
                                const quantity = (
                                    phase: 'baseline' | 'outcome',
                                ) =>
                                    result[phase].allocations.find(
                                        ({
                                            dependent_id,
                                            provider_id,
                                            group_id,
                                        }) =>
                                            dependent_id ===
                                                edge.dependent_id &&
                                            provider_id === providerId &&
                                            group_id === edge.group_id,
                                    )?.quantity ?? 0;
                                return [
                                    labels.get(edge.dependent_id) ??
                                        edge.dependent_id,
                                    quantity('baseline'),
                                    quantity('outcome'),
                                    delta(
                                        quantity('outcome'),
                                        quantity('baseline'),
                                    ),
                                ];
                            })}
                        />
                    )}
                    {!eligible.length && (
                        <p className="text-xs text-muted-foreground">
                            No eligible allocation edges for this provider.
                        </p>
                    )}
                </>
            ) : (
                <p className="text-sm text-muted-foreground">
                    No provider capacity is recorded in this result.
                </p>
            )}
        </section>
    );
}

export default function ImpactIntelligence({
    source,
    result,
    selection,
    select,
    path,
    setPath,
}: {
    source: Source;
    result: Result | null;
    selection: Selection;
    select: (selection: Selection) => void;
    path: Segment[];
    setPath: (steps: Segment[]) => void;
}) {
    const labels = new Map(source.entities.map(({ id, label }) => [id, label]));
    return (
        <aside
            id="impact-intelligence"
            aria-labelledby="intelligence-heading"
            className="min-w-0 space-y-4 divide-y rounded-xl border bg-card p-4 text-card-foreground"
        >
            <div className="space-y-2 pb-4">
                <h2
                    id="intelligence-heading"
                    className="text-base font-semibold"
                >
                    Impact Intelligence
                </h2>
                {result ? (
                    <Coverage result={result} />
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Run a scenario to compare operational outcomes.
                    </p>
                )}
            </div>
            {result && (
                <section className="space-y-2 pb-4">
                    <h3 className="text-sm font-semibold">Affected entities</h3>
                    <p className="text-xs text-muted-foreground">
                        {result.direct_impacts.length} direct ·{' '}
                        {result.indirect_impacts.length} indirect
                    </p>
                    {(
                        [
                            ['Direct', result.direct_impacts],
                            ['Indirect', result.indirect_impacts],
                        ] as const
                    ).map(
                        ([kind, impacts]) =>
                            impacts.length > 0 && (
                                <ul
                                    key={kind}
                                    aria-label={kind + ' impacts'}
                                    className="max-h-44 space-y-1 overflow-y-auto"
                                >
                                    {impacts.map((impact) => (
                                        <li key={impact.entity_id}>
                                            <button
                                                type="button"
                                                aria-pressed={
                                                    selection?.id ===
                                                    impact.entity_id
                                                }
                                                className="w-full rounded-md border px-2 py-1.5 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted"
                                                onClick={() =>
                                                    select({
                                                        kind: 'entity',
                                                        id: impact.entity_id,
                                                    })
                                                }
                                            >
                                                {labels.get(impact.entity_id)}{' '}
                                                <span className="text-xs text-muted-foreground">
                                                    · {kind} ·{' '}
                                                    {impact.after.state}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ),
                    )}
                </section>
            )}
            <div className={result ? 'pb-4' : ''}>
                <Inspector
                    source={source}
                    result={result}
                    selection={selection}
                    path={path}
                    setPath={setPath}
                />
            </div>
            {result && (
                <details open className="space-y-3">
                    <summary className="cursor-pointer text-sm font-medium">
                        Allocation inspector
                    </summary>
                    <AllocationInspector
                        key={selection?.id}
                        source={source}
                        result={result}
                        selection={selection}
                    />
                </details>
            )}
        </aside>
    );
}
