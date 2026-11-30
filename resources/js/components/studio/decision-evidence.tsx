import { useState } from 'react';
import { panel } from '@/components/studio/decision-summary';
import ImpactIntelligence from '@/components/studio/impact-intelligence';
import SimulationGraph from '@/components/studio/simulation-graph';
import type { Phase, Selection } from '@/components/studio/simulation-graph';
import { Button } from '@/components/ui/button';
import type { SavedRun } from '@/types/decisions';
import type { Result, Segment, Source } from '@/types/studio';

export default function DecisionEvidence({
    run,
    source,
}: {
    run: SavedRun & { result: Result };
    source: Source;
}) {
    const [selection, setSelection] = useState<Selection>(null);
    const [path, setPath] = useState<Segment[]>([]);
    const [phase, setPhase] = useState<Phase>('outcome');
    const [open, setOpen] = useState(false);
    const select = (next: Selection) => {
        setSelection(next);
        setPath(
            next?.kind === 'entity'
                ? ([
                      ...run.result.direct_impacts,
                      ...run.result.indirect_impacts,
                  ].find(({ entity_id }) => entity_id === next.id)?.paths[0] ??
                      [])
                : [],
        );
    };
    const order = { unavailable: 2, degraded: 1, running: 0 };
    const affected = [
        ...run.result.direct_impacts,
        ...run.result.indirect_impacts,
    ].sort(
        (left, right) =>
            order[right.after.state] - order[left.after.state] ||
            (right.after.shortage ?? 0) - (left.after.shortage ?? 0) ||
            left.entity_id.localeCompare(right.entity_id),
    );
    const name = (id: string) =>
        source.entities.find((entity) => entity.id === id)?.label ?? id;
    return (
        <details
            className={panel}
            name="decision-run-evidence"
            onToggle={(event) => setOpen(event.currentTarget.open)}
        >
            <summary className="cursor-pointer font-semibold">
                {run.name} · {run.result.direct_impacts.length} direct ·{' '}
                {run.result.indirect_impacts.length} indirect
            </summary>
            {run.description && (
                <p className="text-sm wrap-anywhere whitespace-pre-wrap">
                    {run.description}
                </p>
            )}
            <p className="text-sm">
                Scenario inputs · {run.targets.map(name).join(', ')} unavailable
            </p>
            {affected.length > 0 && (
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                        Affected entities are ordered by outcome state, then by
                        uncovered periods. This is a display order, not a risk
                        score.
                    </p>
                    <ul className="flex flex-wrap gap-2">
                        {affected.slice(0, 5).map((impact) => (
                            <li key={impact.entity_id}>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        select({
                                            kind: 'entity',
                                            id: impact.entity_id,
                                        })
                                    }
                                >
                                    {name(impact.entity_id)} ·{' '}
                                    {impact.after.state}
                                </Button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <p className="text-sm text-muted-foreground">
                The model uses weekly teaching capacity and recorded dependency
                rules. It does not model timetable slots or elapsed propagation
                time. Shared capacity can explain changes through the allocation
                ledger when there is no directed path.
            </p>
            {(run.result.warnings?.length ?? 0) > 0 && (
                <p className="text-sm">
                    Engine warnings ·{' '}
                    {run.result.warnings?.map(({ code }) => code).join(', ')}
                </p>
            )}
            {open && (
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                    <SimulationGraph
                        source={source}
                        result={run.result}
                        selected={selection}
                        select={select}
                        path={path}
                        phase={phase}
                        setPhase={setPhase}
                    />
                    <ImpactIntelligence
                        source={source}
                        result={run.result}
                        selection={selection}
                        select={select}
                        path={path}
                        setPath={setPath}
                    />
                </div>
            )}
        </details>
    );
}
