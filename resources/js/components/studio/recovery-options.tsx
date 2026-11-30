import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';
import {
    ComparisonTable,
    PriorityAssessment,
    money,
    panel,
} from '@/components/studio/decision-summary';
import { selectStyle } from '@/components/studio/scenario-builder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { evaluate } from '@/routes/organizations/decisions';
import type { Recovery, RecoveryOffer, SavedRun } from '@/types/decisions';
import type { Metrics, Result, Source } from '@/types/studio';

const violationMessages: Record<string, string> = {
    invalid_offer: 'The action does not match the frozen catalogue.',
    duplicate_action: 'An action was selected more than once.',
    invalid_standby:
        'Standby activation requires an eligible allocation edge and a valid quantity.',
    standby_blocked: 'An operational prerequisite blocks the standby provider.',
    ineligible_pair:
        'The provider and dependent have no eligible allocation edge.',
    pair_limit: 'The reservation exceeds the allocation edge limit.',
    provider_capacity: 'The provider cannot supply the requested reservation.',
    consumer_demand: 'The reservation exceeds available consumer demand.',
    budget_exceeded: 'The catalogue price exceeds the budget.',
};

function RecoveryMovement({
    before,
    after,
}: {
    before: Metrics;
    after: Metrics;
}) {
    const previous = new Map(
        before.entities.map((entity) => [entity.entity_id, entity]),
    );
    const totals = new Map<string, { gross: number; displaced: number }>();
    for (const entity of after.entities) {
        const original = previous.get(entity.entity_id);
        if (
            entity.unit === null ||
            entity.shortage === null ||
            !original ||
            original.unit !== entity.unit ||
            original.shortage === null
        )
            continue;
        const movement = totals.get(entity.unit) ?? { gross: 0, displaced: 0 };
        const restored = original.shortage - entity.shortage;
        movement.gross += Math.max(0, restored);
        movement.displaced += Math.max(0, -restored);
        totals.set(entity.unit, movement);
    }
    return [...totals].map(([unit, { gross, displaced }]) => (
        <p key={unit} className="mt-2 text-sm tabular-nums">
            Gross recovery {gross} · Displaced shortage {displaced} · Net
            recovery {gross - displaced} {unit.replaceAll('-', ' ')}
        </p>
    ));
}

export default function RecoveryOptions({
    org,
    anchor,
    offers,
    recoveries,
    comparedRuns,
    source,
    currency,
}: {
    org: string;
    anchor: SavedRun & { result: Result };
    offers: RecoveryOffer[];
    recoveries: Recovery[];
    comparedRuns: string[];
    source: Source;
    currency: string;
}) {
    const [selected, setSelected] = useState(offers[0]?.action_id ?? '');
    const [label, setLabel] = useState('');
    const [quantity, setQuantity] = useState('');
    const [budget, setBudget] = useState('');
    const [requestError, setRequestError] = useState('');
    const key = useRef('');
    const form = useForm({
        label: '',
        idempotency_key: '',
        actions: [] as { action_id: string; quantity: number }[],
        budget_minor: null as number | null,
        runs: [] as string[],
    });
    const offer = offers.find(({ action_id }) => action_id === selected);
    const name = (id: string) =>
        source.entities.find((entity) => entity.id === id)?.label ?? id;
    const describe = (item: RecoveryOffer) =>
        item.dependent_id
            ? `Reserve ${name(item.provider_id)} for ${name(item.dependent_id)}`
            : `Activate ${name(item.provider_id)}`;
    const recovered = recoveries.flatMap(({ id, label, result }) =>
        result?.evaluation && result.cost_minor !== null
            ? [
                  {
                      id,
                      label,
                      metrics: result.evaluation.outcome,
                      cost: result.cost_minor,
                  },
              ]
            : [],
    );
    const columns = [
        {
            id: 'baseline',
            label: 'Baseline',
            metrics: anchor.result.baseline,
            cost: 0,
        },
        {
            id: 'shortage',
            label: 'Scenario outcome',
            metrics: anchor.result.outcome,
            cost: 0,
        },
        ...recovered.slice(0, 4),
    ];
    const changeDraft = () => {
        key.current = '';
        setRequestError('');
    };
    return (
        <section className={panel} aria-labelledby="recovery-heading">
            <h2 id="recovery-heading" className="text-lg font-semibold">
                Nexus Recovery
            </h2>
            <p className="text-sm text-muted-foreground">
                Evaluate options on {anchor.name} using its frozen scenario and
                catalogue.
            </p>
            {offers.length > 0 ? (
                <form
                    className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (form.processing || !offer) return;
                        key.current ||= crypto.randomUUID();
                        form.transform(() => ({
                            label: label.trim() || describe(offer),
                            idempotency_key: key.current,
                            actions: [
                                {
                                    action_id: offer.action_id,
                                    quantity: Number(
                                        quantity || offer.max_quantity,
                                    ),
                                },
                            ],
                            budget_minor: budget === '' ? null : Number(budget),
                            runs: comparedRuns,
                        }));
                        form.post(
                            evaluate.url({ organization: org, run: anchor.id }),
                            {
                                preserveScroll: true,
                                onSuccess: () => {
                                    key.current = '';
                                    setLabel('');
                                    setRequestError('');
                                },
                                onHttpException: () => {
                                    setRequestError(
                                        'The evaluation could not be submitted. Check the run and try again.',
                                    );
                                },
                                onNetworkError: () => {
                                    setRequestError(
                                        'The request was interrupted. Submit again to resume it.',
                                    );
                                },
                            },
                        );
                    }}
                >
                    <Label className="block">
                        Catalogue action
                        <select
                            className={selectStyle + ' mt-2'}
                            value={selected}
                            onChange={(event) => {
                                changeDraft();
                                setSelected(event.target.value);
                                setQuantity('');
                            }}
                        >
                            {offers.map((item) => (
                                <option
                                    key={item.action_id}
                                    value={item.action_id}
                                >
                                    {describe(item)}
                                </option>
                            ))}
                        </select>
                    </Label>
                    <Label className="block">
                        Quantity (periods)
                        <Input
                            className="mt-2"
                            type="number"
                            min={offer?.min_quantity}
                            max={offer?.max_quantity}
                            value={quantity || offer?.max_quantity || ''}
                            onChange={(event) => {
                                changeDraft();
                                setQuantity(event.target.value);
                            }}
                        />
                    </Label>
                    <Label className="block">
                        Budget (optional, minor units)
                        <Input
                            className="mt-2"
                            type="number"
                            min="0"
                            max={Number.MAX_SAFE_INTEGER}
                            value={budget}
                            onChange={(event) => {
                                changeDraft();
                                setBudget(event.target.value);
                            }}
                        />
                    </Label>
                    <Label className="block">
                        Option name (optional)
                        <Input
                            className="mt-2"
                            maxLength={120}
                            value={label}
                            onChange={(event) => {
                                changeDraft();
                                setLabel(event.target.value);
                            }}
                        />
                    </Label>
                    <div>
                        <Button disabled={form.processing}>
                            {form.processing
                                ? 'Evaluating…'
                                : 'Evaluate recovery'}
                        </Button>
                    </div>
                    {(requestError || Object.keys(form.errors).length > 0) && (
                        <p
                            role="alert"
                            className="text-sm text-destructive-foreground sm:col-span-2"
                        >
                            {requestError ||
                                Object.values(form.errors).join(' ')}
                        </p>
                    )}
                </form>
            ) : (
                <p className="text-sm text-muted-foreground">
                    This snapshot has no compatible recovery catalogue. Capture
                    a fresh synthetic-school snapshot to try the bundled
                    recovery options.
                </p>
            )}
            <ComparisonTable
                columns={columns}
                currency={currency}
                label="Baseline, scenario and recoveries"
            />
            <PriorityAssessment columns={recovered.slice(0, 4)} allowsCost />
            {recoveries.map(({ id, label, result, state }) => (
                <details key={id} className="rounded-lg border p-3">
                    <summary className="cursor-pointer font-medium">
                        {label} · {result?.feasibility ?? state}
                    </summary>
                    {result?.cost_minor != null && (
                        <p className="mt-2 text-sm">
                            Incremental cost ·{' '}
                            {money(result.cost_minor, result.currency)}
                        </p>
                    )}
                    {result?.cost_minor === null && (
                        <p className="mt-2 text-sm">
                            Incremental cost unavailable
                        </p>
                    )}
                    {result?.violations.map(({ code, entity_ids }) => (
                        <p key={code} className="mt-2 text-sm">
                            {violationMessages[code]}{' '}
                            {entity_ids.map(name).join(', ')}
                        </p>
                    ))}
                    {state === 'failed' && (
                        <p className="mt-2 text-sm">
                            The engine did not complete this evaluation. Submit
                            a new candidate to retry.
                        </p>
                    )}
                    {result?.evaluation && (
                        <>
                            <RecoveryMovement
                                before={anchor.result.outcome}
                                after={result.evaluation.outcome}
                            />
                            <ul className="mt-2 space-y-1 text-sm">
                                {result.evaluation.outcome.entities.flatMap(
                                    (entity) => {
                                        const before =
                                            anchor.result.outcome.entities.find(
                                                ({ entity_id }) =>
                                                    entity_id ===
                                                    entity.entity_id,
                                            );
                                        if (
                                            !before ||
                                            (before.shortage ===
                                                entity.shortage &&
                                                before.state === entity.state)
                                        )
                                            return [];
                                        return [
                                            <li key={entity.entity_id}>
                                                {name(entity.entity_id)} ·{' '}
                                                {before.state} → {entity.state}
                                                {entity.shortage !== null &&
                                                    ` · uncovered ${before.shortage} → ${entity.shortage} ${entity.unit}`}
                                            </li>,
                                        ];
                                    },
                                )}
                            </ul>
                        </>
                    )}
                </details>
            ))}
        </section>
    );
}
