import { Maximize2 } from 'lucide-react';
import { useState } from 'react';
import NexusGraphCanvas from '@/components/nexus-graph-canvas';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { selectStyle } from '@/components/studio/scenario-builder';
import type { Result, Segment, Source } from '@/types/studio';

export type Selection = { kind: 'entity' | 'relationship'; id: string } | null;
export type Phase = 'baseline' | 'outcome';
export function dependencyStatus(
    satisfied: boolean,
    allocated: number | null,
): string {
    return satisfied
        ? 'Satisfied'
        : allocated
          ? 'Partially satisfied'
          : 'Unsatisfied';
}

export default function SimulationGraph({
    source,
    result,
    selected,
    select,
    path,
    phase,
    setPhase,
}: {
    source: Source;
    result: Result | null;
    selected: Selection;
    select: (selection: Selection) => void;
    path: Segment[];
    phase: Phase;
    setPhase: (phase: Phase) => void;
}) {
    const [search, setSearch] = useState('');
    const [impact, setImpact] = useState('all');
    const [relationship, setRelationship] = useState('all');
    const [mode, setMode] = useState<'map' | 'list'>('map');
    const [expanded, setExpanded] = useState(false);
    const [pathOnly, setPathOnly] = useState(false);
    const focusPath = pathOnly && path.length > 0;
    const marks = new Map<string, string>([
        ...(result?.direct_impacts.map(
            ({ entity_id }) => [entity_id, 'Directly modified'] as const,
        ) ?? []),
        ...(result?.indirect_impacts.map(
            ({ entity_id }) => [entity_id, 'Indirectly affected'] as const,
        ) ?? []),
    ]);
    const phaseMetrics = result?.[phase];
    const states = new Map(
        phaseMetrics?.entities.map(({ entity_id, state }) => [
            entity_id,
            state,
        ]),
    );
    const groupStates = new Map(
        phaseMetrics?.dependency_evaluations.map((group) => [
            group.group_id,
            dependencyStatus(group.satisfied, group.allocated),
        ]),
    );
    const relationshipTypes = new Map(
        source.relationship_types.map((item) => [
            item.id,
            { ...item, label: item.label ?? item.code },
        ]),
    );
    const entities = source.entities.map((item) => ({
        ...item,
        state: phaseMetrics
            ? (states.get(item.id) ?? ('unknown' as const))
            : item.state,
    }));
    const entityIndex = new Map(entities.map((item) => [item.id, item]));
    const pathNodes = new Set(
        path.flatMap(({ from_entity_id, to_entity_id }) => [
            from_entity_id,
            to_entity_id,
        ]),
    );
    const pathEdges = new Set(
        path.map(({ relationship_id }) => relationship_id),
    );
    const visibleNodes = focusPath
        ? pathNodes
        : new Set(
              entities
                  .filter(
                      (item) =>
                          pathNodes.has(item.id) ||
                          (item.label
                              .toLowerCase()
                              .includes(search.trim().toLowerCase()) &&
                              (impact === 'all' ||
                                  (marks.get(item.id) ?? 'Unchanged') ===
                                      impact)),
                  )
                  .map(({ id }) => id),
          );
    const visibleEdges = focusPath
        ? pathEdges
        : new Set(
              source.relationships
                  .filter(
                      (item) =>
                          pathEdges.has(item.id) ||
                          (visibleNodes.has(item.provider_id) &&
                              visibleNodes.has(item.dependent_id) &&
                              (relationship === 'all' ||
                                  relationshipTypes.get(item.type_id)?.kind ===
                                      relationship)),
                  )
                  .map(({ id }) => id),
          );
    const canvas = (large = false) => (
        <NexusGraphCanvas
            key={focusPath ? 'path' : 'snapshot'}
            entities={
                focusPath
                    ? entities.filter(({ id }) => pathNodes.has(id))
                    : entities
            }
            relationships={
                focusPath
                    ? source.relationships.filter(({ id }) => pathEdges.has(id))
                    : source.relationships
            }
            types={relationshipTypes}
            expanded={large}
            evidence={{
                marks,
                pathNodes,
                pathEdges,
                groupStates,
                selectedId: selected?.id ?? null,
                visibleNodes,
                visibleEdges,
                hasResult: result !== null,
                focused: focusPath,
            }}
            onSelectEntity={(id) => select({ kind: 'entity', id })}
            onSelectRelationship={(id) => select({ kind: 'relationship', id })}
        />
    );
    return (
        <section
            id="simulation-graph"
            aria-labelledby="graph-heading"
            className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 id="graph-heading" className="text-base font-semibold">
                        Simulation Graph
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {source.id
                            ? 'Immutable snapshot'
                            : 'Current graph preview'}{' '}
                        · Revision {source.revision}
                    </p>
                </div>
                {entities.length > 0 && (
                    <Dialog open={expanded} onOpenChange={setExpanded}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Maximize2 /> Expand graph
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="h-[94dvh] w-[96vw] max-w-[96vw] grid-rows-[auto_auto_minmax(0,1fr)] motion-reduce:animate-none sm:max-w-[96vw]">
                            <DialogTitle>Expanded simulation graph</DialogTitle>
                            <DialogDescription>
                                {result ? phase : 'Snapshot'} · Revision{' '}
                                {source.revision}. Select a node or edge to
                                update its inspector.
                            </DialogDescription>
                            {expanded && canvas(true)}
                        </DialogContent>
                    </Dialog>
                )}
            </div>
            <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                    <div
                        aria-label="Graph view"
                        role="group"
                        className="flex flex-wrap gap-1"
                    >
                        <Button
                            size="sm"
                            variant={mode === 'map' ? 'secondary' : 'ghost'}
                            aria-pressed={mode === 'map'}
                            onClick={() => setMode('map')}
                        >
                            Map
                        </Button>
                        <Button
                            size="sm"
                            variant={mode === 'list' ? 'secondary' : 'ghost'}
                            aria-pressed={mode === 'list'}
                            onClick={() => setMode('list')}
                        >
                            Graph list
                        </Button>
                    </div>
                    {result && (
                        <div
                            aria-label="Simulation phase"
                            role="group"
                            className="flex flex-wrap gap-1"
                        >
                            <Button
                                size="sm"
                                variant={
                                    phase === 'baseline' ? 'secondary' : 'ghost'
                                }
                                aria-pressed={phase === 'baseline'}
                                onClick={() => setPhase('baseline')}
                            >
                                Baseline
                            </Button>
                            <Button
                                size="sm"
                                variant={
                                    phase === 'outcome' ? 'secondary' : 'ghost'
                                }
                                aria-pressed={phase === 'outcome'}
                                onClick={() => setPhase('outcome')}
                            >
                                Outcome
                            </Button>
                        </div>
                    )}
                    {path.length > 0 && (
                        <Button
                            size="sm"
                            variant={focusPath ? 'secondary' : 'outline'}
                            aria-pressed={focusPath}
                            onClick={() => setPathOnly(!focusPath)}
                        >
                            Causal path only
                        </Button>
                    )}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                    <div>
                        <Label htmlFor="studio-graph-search" className="mb-1">
                            Search graph
                        </Label>
                        <Input
                            type="search"
                            id="studio-graph-search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <div>
                        <Label htmlFor="studio-edge-kind" className="mb-1">
                            Relationships
                        </Label>
                        <select
                            id="studio-edge-kind"
                            className={selectStyle}
                            value={relationship}
                            onChange={(event) =>
                                setRelationship(event.target.value)
                            }
                        >
                            <option value="all">All relationships</option>
                            {[
                                ...new Set(
                                    source.relationship_types.map(
                                        ({ kind }) => kind,
                                    ),
                                ),
                            ]
                                .sort()
                                .map((kind) => (
                                    <option key={kind}>{kind}</option>
                                ))}
                        </select>
                    </div>
                    {result && (
                        <div>
                            <Label
                                htmlFor="studio-impact-filter"
                                className="mb-1"
                            >
                                Impact
                            </Label>
                            <select
                                id="studio-impact-filter"
                                className={selectStyle}
                                value={impact}
                                onChange={(event) =>
                                    setImpact(event.target.value)
                                }
                            >
                                <option value="all">All entities</option>
                                {[
                                    'Directly modified',
                                    'Indirectly affected',
                                    'Unchanged',
                                ].map((item) => (
                                    <option key={item}>{item}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
                <p aria-live="polite" className="text-xs text-muted-foreground">
                    {visibleNodes.size} of {entities.length} entities ·{' '}
                    {visibleEdges.size === 1
                        ? '1 relationship'
                        : visibleEdges.size + ' relationships'}
                    {path.length > 0
                        ? ' · Selected causal path highlighted'
                        : ''}
                </p>
                {visibleNodes.size === 0 ? (
                    <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                        {entities.length
                            ? 'No entities match these filters.'
                            : 'Add entities to see their dependency graph.'}
                    </p>
                ) : mode === 'map' ? (
                    canvas()
                ) : (
                    <div className="max-h-[34rem] space-y-4 overflow-auto rounded-lg border p-3">
                        <ul aria-label="Graph entities" className="divide-y">
                            {entities
                                .filter(({ id }) => visibleNodes.has(id))
                                .map((item) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            aria-pressed={
                                                selected?.id === item.id
                                            }
                                            className="flex w-full flex-wrap justify-between gap-2 rounded px-2 py-2 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                                            onClick={() =>
                                                select({
                                                    kind: 'entity',
                                                    id: item.id,
                                                })
                                            }
                                        >
                                            <span className="font-medium">
                                                {item.label}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {item.state} ·{' '}
                                                {marks.get(item.id) ??
                                                    'Unchanged'}
                                                {pathNodes.has(item.id)
                                                    ? ' · Causal path'
                                                    : ''}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                        </ul>
                        <h3 className="text-sm font-semibold">
                            Provider → dependent
                        </h3>
                        <ul
                            aria-label="Graph relationships"
                            className="divide-y"
                        >
                            {source.relationships
                                .filter(({ id }) => visibleEdges.has(id))
                                .map((item) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            aria-pressed={
                                                selected?.id === item.id
                                            }
                                            className="w-full rounded px-2 py-2 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                                            onClick={() =>
                                                select({
                                                    kind: 'relationship',
                                                    id: item.id,
                                                })
                                            }
                                        >
                                            {
                                                entityIndex.get(
                                                    item.provider_id,
                                                )?.label
                                            }{' '}
                                            →{' '}
                                            {
                                                entityIndex.get(
                                                    item.dependent_id,
                                                )?.label
                                            }
                                            <span className="block text-xs text-muted-foreground">
                                                {
                                                    relationshipTypes.get(
                                                        item.type_id,
                                                    )?.label
                                                }
                                                {item.group_id &&
                                                groupStates.get(item.group_id)
                                                    ? ' · ' +
                                                      groupStates.get(
                                                          item.group_id,
                                                      )
                                                    : ''}
                                                {pathEdges.has(item.id)
                                                    ? ' · Causal path'
                                                    : ''}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}
