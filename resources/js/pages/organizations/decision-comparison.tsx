import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import DecisionEvidence from '@/components/studio/decision-evidence';
import {
    ComparisonTable,
    PriorityAssessment,
    panel,
} from '@/components/studio/decision-summary';
import RecoveryOptions from '@/components/studio/recovery-options';
import { Button } from '@/components/ui/button';
import { decisions, simulations } from '@/routes/organizations';
import type { DecisionProps } from '@/types/decisions';

function ComparisonWorkspace({
    organization,
    graph,
    runs,
    options,
    basis,
    offers,
    recoveries,
}: DecisionProps) {
    const [draft, setDraft] = useState(runs.map(({ id }) => id));
    const [pending, setPending] = useState(false);
    const [comparisonError, setComparisonError] = useState('');
    const qualified = runs.flatMap((run) =>
        run.result ? [{ ...run, result: run.result }] : [],
    );
    const anchor = qualified[0];
    const loaded = new Map(runs.map((run) => [run.id, run]));
    const columns = qualified.map(({ id, name, result }) => ({
        id,
        label: name,
        metrics: result.outcome,
        direct: result.direct_impacts.length,
        indirect: result.indirect_impacts.length,
    }));
    const visit = (ids: string[]) =>
        router.get(
            decisions.url(organization.id),
            { runs: ids },
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => {
                    setPending(true);
                    setComparisonError('');
                },
                onError: () =>
                    setComparisonError(
                        'Check the saved scenario selection and try again.',
                    ),
                onHttpException: () => {
                    setComparisonError(
                        'The comparison could not be loaded. Try again.',
                    );
                },
                onNetworkError: () => {
                    setComparisonError(
                        'The connection was interrupted. Try again.',
                    );
                },
                onFinish: () => setPending(false),
            },
        );
    return (
        <div className="mx-auto w-full max-w-[112rem] space-y-4 p-4 lg:p-6">
            <Head title="Decision comparison" />
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Decision comparison
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {organization.name}
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href={simulations(organization.id)}>
                        Impact Studio
                    </Link>
                </Button>
            </header>
            <section className={panel} aria-labelledby="runs-heading">
                <h2 id="runs-heading" className="text-lg font-semibold">
                    Saved scenarios
                </h2>
                <p className="text-sm text-muted-foreground">
                    Select up to four completed runs. The first selected run
                    defines the shared snapshot and the recovery scenario.
                </p>
                {comparisonError && (
                    <p
                        role="alert"
                        className="text-sm text-destructive-foreground"
                    >
                        {comparisonError}
                    </p>
                )}
                {options.length > 0 ? (
                    <div className="max-h-56 space-y-2 overflow-y-auto">
                        {options.map((option) => (
                            <div
                                key={option.id}
                                className="flex flex-wrap items-center gap-x-3 gap-y-1"
                            >
                                <label className="flex min-w-0 items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={draft.includes(option.id)}
                                        disabled={
                                            pending ||
                                            (draft.length >= 4 &&
                                                !draft.includes(option.id))
                                        }
                                        onChange={(event) =>
                                            setDraft(
                                                event.target.checked
                                                    ? [...draft, option.id]
                                                    : draft.filter(
                                                          (id) =>
                                                              id !== option.id,
                                                      ),
                                            )
                                        }
                                    />
                                    <span className="wrap-anywhere">
                                        {option.name} ·{' '}
                                        {option.snapshot_id.slice(0, 8)}
                                        {draft[0] === option.id
                                            ? ' · reference'
                                            : ''}
                                    </span>
                                </label>
                                {loaded.get(option.id)?.compatible ===
                                    false && (
                                    <span className="text-xs text-destructive-foreground">
                                        Different comparison basis
                                    </span>
                                )}
                                <Link
                                    className="text-sm text-primary underline"
                                    href={simulations(organization.id, {
                                        query: { run: option.id },
                                    })}
                                >
                                    Open scenario
                                </Link>
                                <Link
                                    className="text-sm text-primary underline"
                                    href={simulations(organization.id, {
                                        query: { run: option.id, copy: 1 },
                                    })}
                                >
                                    Duplicate scenario
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm">
                        No completed simulations are available. Run a scenario
                        in Impact Studio to start.
                    </p>
                )}
                <div className="flex flex-wrap gap-2">
                    <Button
                        disabled={pending || draft.length === 0}
                        onClick={() => visit(draft)}
                    >
                        {pending ? 'Loading…' : 'Compare selected runs'}
                    </Button>
                    <Button
                        variant="outline"
                        disabled={
                            pending || (draft.length === 0 && runs.length === 0)
                        }
                        onClick={() => {
                            setDraft([]);
                            visit([]);
                        }}
                    >
                        Reset selection
                    </Button>
                    {anchor && (
                        <Button variant="outline" asChild>
                            <Link
                                href={simulations(organization.id, {
                                    query: { snapshot: anchor.snapshot_id },
                                })}
                            >
                                New scenario on this snapshot
                            </Link>
                        </Button>
                    )}
                </div>
            </section>
            {basis && anchor && graph && (
                <>
                    <section
                        className={panel}
                        aria-labelledby="outcomes-heading"
                    >
                        <h2
                            id="outcomes-heading"
                            className="text-lg font-semibold"
                        >
                            Common baseline and outcomes
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Snapshot {anchor.snapshot_id.slice(0, 8)} · Rule{' '}
                            {basis.rule} · Engine {anchor.engine_version} ·{' '}
                            {basis.horizon}-day horizon
                        </p>
                        {runs.some((run) => !run.compatible) && (
                            <p role="status" className="text-sm">
                                Runs with a different snapshot or engine version
                                are excluded from the metric comparison.
                            </p>
                        )}
                        <ComparisonTable
                            columns={[
                                {
                                    id: 'baseline',
                                    label: 'Baseline',
                                    metrics: anchor.result.baseline,
                                },
                                ...columns,
                            ]}
                            currency={basis.currency}
                            label="Baseline and saved scenario outcomes"
                        />
                        <PriorityAssessment
                            columns={columns}
                            allowsCost={false}
                        />
                    </section>
                    <RecoveryOptions
                        key={anchor.id}
                        org={organization.id}
                        anchor={anchor}
                        source={graph}
                        currency={basis.currency}
                        offers={offers}
                        recoveries={recoveries}
                        comparedRuns={runs.map(({ id }) => id)}
                    />
                    <section
                        className="space-y-3"
                        aria-labelledby="evidence-heading"
                    >
                        <h2
                            id="evidence-heading"
                            className="text-lg font-semibold"
                        >
                            Impact evidence
                        </h2>
                        {qualified.map((run) => (
                            <DecisionEvidence
                                key={run.id}
                                run={run}
                                source={graph}
                            />
                        ))}
                    </section>
                </>
            )}
        </div>
    );
}

export default function DecisionComparison(props: DecisionProps) {
    return <ComparisonWorkspace key={props.organization.id} {...props} />;
}
