import {
    Background,
    Controls,
    MarkerType,
    Position,
    ReactFlow,
} from '@xyflow/react';
import type { Edge, Node } from '@xyflow/react';
import '@xyflow/react/style.css';
import { useAppearance } from '@/hooks/use-appearance';
import type { Entity, Relationship, RelationshipType } from '@/types/graph';

function layout(
    entities: Entity[],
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
}: {
    entities: Entity[];
    relationships: Relationship[];
    types: Map<string, RelationshipType>;
    onSelectEntity: (id: string) => void;
    onSelectRelationship: (id: string) => void;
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
        return {
            id: entity.id,
            data: {
                label: (
                    <>
                        <strong>{entity.label}</strong>
                        <span className="block capitalize">{entity.state}</span>
                    </>
                ),
            },
            position: {
                x:
                    ((levelColumns.get(column) ?? 0) +
                        Math.floor(row / rowsPerColumn)) *
                    240,
                y: (row % rowsPerColumn) * 78,
            },
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
            ariaLabel: entity.label + ', ' + entity.state,
        };
    });
    const edgeOrders = new Map<string, number>();
    const edges: Edge[] = relationships.map((edge) => {
        const type = types.get(edge.type_id);
        const kind = type?.kind ?? 'administrative';
        const key = edge.provider_id + ':' + edge.dependent_id;
        const index = edgeOrders.get(key) ?? 0;
        edgeOrders.set(key, index + 1);
        const color = colors[kind];
        return {
            id: edge.id,
            source: edge.provider_id,
            target: edge.dependent_id,
            label: type?.label,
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
                strokeWidth: 1.6,
                strokeDasharray:
                    kind === 'operational' || kind === 'allocation'
                        ? undefined
                        : '6 4',
            },
        };
    });

    return (
        <div
            className="nexus-graph-map h-[30rem] overflow-hidden rounded-xl border bg-background"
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
            </ReactFlow>
        </div>
    );
}
