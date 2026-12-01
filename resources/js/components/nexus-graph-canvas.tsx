import {
    Background,
    Controls,
    MarkerType,
    MiniMap,
    Panel,
    Position,
    ReactFlow,
    useReactFlow,
} from '@xyflow/react';
import type { Edge, Node } from '@xyflow/react';
import '@xyflow/react/style.css';
import {
    CircleCheck,
    CircleHelp,
    CircleMinus,
    TriangleAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import type { Entity, Relationship, RelationshipType } from '@/types/graph';

type CanvasEntity = Pick<Entity, 'id' | 'label'> & {
    state: Entity['state'] | 'degraded' | 'unknown';
};

const stateIcons = {
    running: CircleCheck,
    unavailable: CircleMinus,
    degraded: TriangleAlert,
    unknown: CircleHelp,
};

type Evidence = {
    marks: ReadonlyMap<string, string>;
    pathNodes: ReadonlySet<string>;
    pathEdges: ReadonlySet<string>;
    groupStates: ReadonlyMap<string, string>;
    selectedId: string | null;
    visibleNodes: ReadonlySet<string>;
    visibleEdges: ReadonlySet<string>;
    hasResult: boolean;
    focused: boolean;
};

function ZoomToPath({ nodes }: { nodes: ReadonlySet<string> }) {
    const { fitView } = useReactFlow();
    return (
        <Panel position="top-right">
            <Button
                size="sm"
                variant="outline"
                onClick={() => {
                    void fitView({
                        nodes: [...nodes].map((id) => ({ id })),
                        maxZoom: 1,
                        padding: 0.2,
                    });
                }}
            >
                Zoom to causal path
            </Button>
        </Panel>
    );
}

function layout(
    entities: CanvasEntity[],
    relationships: Relationship[],
    types: Map<string, RelationshipType>,
) {
    const inbound = new Map(entities.map(({ id }) => [id, 0]));
    const levels = new Map(entities.map(({ id }) => [id, 0]));
    const outgoing = new Map<string, string[]>();
    for (const edge of relationships) {
        const kind = types.get(edge.type_id)?.kind;
        if (kind !== 'operational' && kind !== 'allocation') continue;
        inbound.set(
            edge.dependent_id,
            (inbound.get(edge.dependent_id) ?? 0) + 1,
        );
        outgoing.set(edge.provider_id, [
            ...(outgoing.get(edge.provider_id) ?? []),
            edge.dependent_id,
        ]);
    }
    const queue = entities
        .filter(({ id }) => inbound.get(id) === 0)
        .map(({ id }) => id);
    for (const id of queue) {
        for (const target of outgoing.get(id) ?? []) {
            levels.set(
                target,
                Math.max(levels.get(target) ?? 0, (levels.get(id) ?? 0) + 1),
            );
            const pending = (inbound.get(target) ?? 0) - 1;
            inbound.set(target, pending);
            if (pending === 0) queue.push(target);
        }
    }
    return levels;
}

const lightEdges = {
    allocation: '#0d9488',
    operational: '#6366f1',
    administrative: '#64748b',
    containment: '#64748b',
    financial: '#64748b',
};

const darkEdges = {
    allocation: '#2dd4bf',
    operational: '#a5b4fc',
    administrative: '#94a3b8',
    containment: '#94a3b8',
    financial: '#94a3b8',
};

export default function NexusGraphCanvas({
    entities,
    relationships,
    types,
    onSelectEntity,
    onSelectRelationship,
    evidence,
    expanded = false,
}: {
    entities: CanvasEntity[];
    relationships: Relationship[];
    types: Map<string, RelationshipType>;
    onSelectEntity: (id: string) => void;
    onSelectRelationship: (id: string) => void;
    evidence?: Evidence;
    expanded?: boolean;
}) {
    const { resolvedAppearance } = useAppearance();
    const colors = resolvedAppearance === 'dark' ? darkEdges : lightEdges;
    const levels = layout(entities, relationships, types);
    const rowsPerColumn = 7;
    const levelSizes = new Map<number, number>();
    for (const level of levels.values()) {
        levelSizes.set(level, (levelSizes.get(level) ?? 0) + 1);
    }
    const levelColumns = new Map<number, number>();
    let nextColumn = 0;
    for (const [level, size] of [...levelSizes].sort(([a], [b]) => a - b)) {
        levelColumns.set(level, nextColumn);
        nextColumn += Math.ceil(size / rowsPerColumn);
    }
    const rows = new Map<number, number>();
    const nodes: Node[] = entities.map((entity) => {
        const column = levels.get(entity.id) ?? 0;
        const row = rows.get(column) ?? 0;
        rows.set(column, row + 1);
        const mark = evidence?.marks.get(entity.id) ?? 'Unchanged';
        const highlighted = evidence?.pathNodes.has(entity.id);
        const StateIcon = stateIcons[entity.state];
        return {
            id: entity.id,
            data: {
                label: (
                    <>
                        <strong>{entity.label}</strong>
                        <span className="flex items-center justify-center gap-1 capitalize">
                            {evidence && (
                                <StateIcon
                                    className="size-3"
                                    aria-hidden="true"
                                />
                            )}
                            {entity.state}
                        </span>
                        {evidence?.hasResult && (
                            <span className="block font-medium">{mark}</span>
                        )}
                    </>
                ),
            },
            position: {
                x:
                    ((levelColumns.get(column) ?? 0) +
                        Math.floor(row / rowsPerColumn)) *
                    (evidence?.focused ? 340 : 240),
                y: (row % rowsPerColumn) * (evidence ? 105 : 78),
            },
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
            ariaLabel: evidence?.hasResult
                ? entity.label + ', ' + entity.state + ', ' + mark
                : entity.label + ', ' + entity.state,
            className: evidence ? 'studio-node' : undefined,
            hidden: evidence
                ? !evidence.visibleNodes.has(entity.id)
                : undefined,
            selected: evidence?.selectedId === entity.id || undefined,
            style: highlighted
                ? { outline: '3px solid var(--primary)', outlineOffset: '2px' }
                : undefined,
        };
    });
    const edgeOrders = new Map<string, number>();
    const edges: Edge[] = relationships.map((edge) => {
        const type = types.get(edge.type_id);
        const kind = type?.kind ?? 'administrative';
        const key = edge.provider_id + ':' + edge.dependent_id;
        const index = edgeOrders.get(key) ?? 0;
        edgeOrders.set(key, index + 1);
        const highlighted = evidence?.pathEdges.has(edge.id);
        const groupState = edge.group_id
            ? evidence?.groupStates.get(edge.group_id)
            : undefined;
        const color = highlighted ? 'var(--primary)' : colors[kind];
        const label = groupState
            ? `${type?.label ?? 'Relationship'} · ${groupState}`
            : type?.label;
        return {
            id: edge.id,
            source: edge.provider_id,
            target: edge.dependent_id,
            label,
            ariaLabel: label,
            hidden: evidence ? !evidence.visibleEdges.has(edge.id) : undefined,
            type: 'smoothstep',
            pathOptions: {
                offset: 16 + index * 24,
                stepPosition:
                    0.5 +
                    (index % 2 === 0 ? 1 : -1) * Math.min(0.4, index * 0.12),
            },
            markerEnd: { type: MarkerType.ArrowClosed, color },
            style: {
                stroke: color,
                strokeWidth: highlighted ? 4 : 1.6,
                strokeDasharray:
                    (kind === 'operational' || kind === 'allocation') &&
                    groupState !== 'Unsatisfied'
                        ? undefined
                        : '6 4',
            },
        };
    });

    return (
        <div
            className={`nexus-graph-map overflow-hidden rounded-xl border bg-background ${expanded ? 'h-full' : evidence ? 'h-[34rem]' : 'h-[30rem]'}`}
            role="group"
            aria-label="Directed dependency map"
            data-theme={resolvedAppearance}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodesDraggable={false}
                nodesConnectable={false}
                fitView
                minZoom={0.08}
                maxZoom={2}
                deleteKeyCode={null}
                onNodeClick={(_, node) => onSelectEntity(node.id)}
                onEdgeClick={(_, edge) => onSelectRelationship(edge.id)}
            >
                <Background gap={20} />
                <Controls showInteractive={false} />
                {evidence &&
                    !evidence.focused &&
                    evidence.pathNodes.size > 0 && (
                        <ZoomToPath nodes={evidence.pathNodes} />
                    )}
                {evidence && (
                    <MiniMap
                        pannable
                        zoomable
                        nodeColor="var(--primary)"
                        bgColor="var(--card)"
                        maskColor="color-mix(in srgb, var(--background) 65%, transparent)"
                    />
                )}
            </ReactFlow>
        </div>
    );
}
