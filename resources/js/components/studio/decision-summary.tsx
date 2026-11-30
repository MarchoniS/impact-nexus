import { useState } from 'react';
import { percent } from '@/components/studio/impact-intelligence';
import { selectStyle } from '@/components/studio/scenario-builder';
import { Label } from '@/components/ui/label';
import type { Metrics } from '@/types/studio';

export type Column = {
    id: string;
    label: string;
    metrics: Metrics;
    cost?: number;
    direct?: number;
    indirect?: number;
};
type Priority = '' | 'coverage' | 'operations' | 'cost';

export const panel =
    'min-w-0 space-y-4 rounded-xl border bg-card p-4 text-card-foreground';
export function money(amount: number, currency: string) {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
    }).format(amount / 100);
}

function unavailable(metrics: Metrics) {
    return metrics.entities.filter((entity) => entity.state === 'unavailable')
        .length;
}

export function ComparisonTable({
    columns,
    currency,
    label,
}: {
    columns: Column[];
    currency: string;
    label: string;
}) {
    const units = [
        ...new Set(
            columns.flatMap(({ metrics }) =>
                metrics.pools.map((pool) => pool.unit),
            ),
        ),
    ];
    const rows = units.flatMap((unit) => [
        {
            label: `Coverage · ${unit.replaceAll('-', ' ')}`,
            values: columns.map(({ metrics }) =>
                percent(
                    metrics.pools.find((pool) => pool.unit === unit)
                        ?.covered_ratio,
                ),
            ),
        },
        {
            label: `Uncovered · ${unit.replaceAll('-', ' ')}`,
            values: columns.map(
                ({ metrics }) =>
                    metrics.pools.find((pool) => pool.unit === unit)
                        ?.uncovered ?? 'N/A',
            ),
        },
    ]);
    rows.push(
        {
            label: 'Unavailable entities',
            values: columns.map(({ metrics }) => unavailable(metrics)),
        },
        {
            label: 'Unsatisfied dependencies',
            values: columns.map(
                ({ metrics }) =>
                    metrics.dependency_evaluations.filter(
                        (group) => !group.satisfied,
                    ).length,
            ),
        },
    );
    if (columns.some(({ cost }) => cost !== undefined)) {
        rows.push({
            label: 'Incremental recovery cost',
            values: columns.map(({ cost }) =>
                cost === undefined ? 'N/A' : money(cost, currency),
            ),
        });
    }
    if (columns.some(({ direct }) => direct !== undefined)) {
        rows.push(
            {
                label: 'Direct impacts',
                values: columns.map(({ direct }) => direct ?? 0),
            },
            {
                label: 'Indirect impacts',
                values: columns.map(({ indirect }) => indirect ?? 0),
            },
        );
    }
    return (
        <div
            tabIndex={0}
            role="region"
            aria-label={label}
            className="overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-ring"
        >
            <table className="w-full border-collapse text-left text-sm tabular-nums">
                <thead className="bg-muted text-muted-foreground">
                    <tr>
                        <th
                            scope="col"
                            className="sticky left-0 z-10 bg-muted p-3"
                        >
                            Measure
                        </th>
                        {columns.map(({ id, label }) => (
                            <th key={id} scope="col" className="min-w-24 p-3">
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rows.map((row) => (
                        <tr key={row.label}>
                            <th
                                scope="row"
                                className="sticky left-0 z-10 max-w-36 min-w-28 bg-card p-3 font-medium lg:max-w-none"
                            >
                                {row.label}
                            </th>
                            {row.values.map((value, index) => (
                                <td key={columns[index].id} className="p-3">
                                    {value}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function PriorityAssessment({
    columns,
    allowsCost,
}: {
    columns: Column[];
    allowsCost: boolean;
}) {
    const [priority, setPriority] = useState<Priority>('');
    if (columns.length < 2) return null;
    const unit = columns[0].metrics.pools[0]?.unit;
    const comparableCoverage =
        unit &&
        columns.every(
            ({ metrics }) =>
                metrics.pools.length === 1 &&
                metrics.pools[0].unit === unit &&
                metrics.pools[0].covered_ratio !== null,
        );
    const value = (column: Column) => {
        switch (priority) {
            case 'coverage':
                return comparableCoverage
                    ? column.metrics.pools[0].uncovered
                    : undefined;
            case 'operations':
                return unavailable(column.metrics);
            case 'cost':
                return column.cost;
            default:
                return undefined;
        }
    };
    const values = columns.map(value);
    const best = values.every((item): item is number => item !== undefined)
        ? Math.min(...values)
        : undefined;
    const leaders =
        best === undefined
            ? []
            : columns.filter((column) => value(column) === best);
    return (
        <div className="space-y-2 border-t pt-4">
            <Label className="block">
                Decision priority
                <select
                    className={selectStyle + ' mt-2 block max-w-xs'}
                    value={priority}
                    onChange={(event) =>
                        setPriority(event.target.value as Priority)
                    }
                >
                    <option value="">Choose a priority</option>
                    <option value="coverage">Fewest uncovered periods</option>
                    <option value="operations">
                        Fewest unavailable entities
                    </option>
                    {allowsCost && (
                        <option value="cost">Lowest incremental cost</option>
                    )}
                </select>
            </Label>
            <p aria-live="polite" className="text-sm">
                {leaders.length > 0
                    ? `${leaders.length === 1 ? 'Leads on this measure' : 'Tied on this measure'} · ${leaders.map(({ label }) => label).join(', ')}`
                    : priority
                      ? 'This measure is unavailable on the shared basis.'
                      : 'Compare the measured trade-offs before choosing an option.'}
            </p>
            <p className="text-sm text-muted-foreground">
                This assessment uses the selected measure. The other results
                remain visible for judging trade-offs. It does not account for
                factors outside the model.
            </p>
        </div>
    );
}
