import { Head, Link, useForm } from '@inertiajs/react';
import { GitFork, List, Network, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import NexusGraphCanvas from '@/components/nexus-graph-canvas';
import {
    EntityForm,
    RelationshipForm,
    RemovalForm,
} from '@/components/nexus-graph-forms';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { graph, index, simulations } from '@/routes/organizations';
import {
    catalog,
    demo,
    entity as saveEntity,
    relationship as saveRelationship,
    remove,
} from '@/routes/organizations/graph';
import type {
    Entity,
    EntityType,
    Group,
    Relationship,
    RelationshipType,
} from '@/types/graph';
import type { Organization } from '@/types/workspace';

type Props = {
    organization: Organization;
    revision: number;
    entityTypes: EntityType[];
    entities: Entity[];
    relationshipTypes: RelationshipType[];
    relationships: Relationship[];
    groups: Group[];
};

type Selection =
    | { record: 'entity'; id?: string }
    | { record: 'relationship'; id?: string }
    | null;

export default function NexusGraph({
    organization,
    revision,
    entityTypes,
    entities,
    relationshipTypes,
    relationships,
    groups,
}: Props) {
    const [view, setView] = useState<'map' | 'list'>('map');
    const [selection, setSelection] = useState<Selection>(null);
    const returnFocus = useRef<HTMLElement | null>(null);
    const open = (next: Selection) => {
        const focused = document.activeElement;
        returnFocus.current = focused instanceof HTMLElement ? focused : null;
        setSelection(next);
    };
    const setup = useForm<{ graph?: string }>({});
    const entitiesById = new Map(entities.map((record) => [record.id, record]));
    const typesById = new Map(relationshipTypes.map((type) => [type.id, type]));
    const groupById = new Map(groups.map((group) => [group.id, group]));
    const entity =
        selection?.record === 'entity' && selection.id
            ? entitiesById.get(selection.id)
            : undefined;
    const relationship =
        selection?.record === 'relationship' && selection.id
            ? relationships.find(({ id }) => id === selection.id)
            : undefined;
    const relationshipGroup = relationship?.group_id
        ? groupById.get(relationship.group_id)
        : undefined;
    const close = () => setSelection(null);
    const selectEntity = (id: string) => open({ record: 'entity', id });
    const selectRelationship = (id: string) =>
        open({ record: 'relationship', id });
    const describeEdge = (edge: Relationship) => {
        const provider =
            entitiesById.get(edge.provider_id)?.label ?? 'Unknown provider';
        const dependent =
            entitiesById.get(edge.dependent_id)?.label ?? 'Unknown dependent';
        return `${provider} → ${dependent}`;
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
            <Head title="Nexus Graph" />
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Nexus Graph
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {organization.name} · Revision {revision}
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href={simulations(organization.id)}>
                        Open Impact Studio
                    </Link>
                </Button>
                {entityTypes.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            onClick={() => open({ record: 'relationship' })}
                            disabled={entities.length < 2}
                        >
                            <GitFork /> Add relationship
                        </Button>
                        <Button onClick={() => open({ record: 'entity' })}>
                            <Plus /> Add entity
                        </Button>
                    </div>
                )}
            </header>
            {entities.length === 0 ? (
                <section className="space-y-4 rounded-xl border border-dashed bg-card p-6">
                    <h2 className="font-semibold">
                        Start modelling your organisation
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Load the fictional Northbridge school or start with an
                        empty catalogue.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            disabled={setup.processing}
                            onClick={() =>
                                setup.post(demo.url(organization.id))
                            }
                        >
                            Load synthetic school
                        </Button>
                        {entityTypes.length === 0 && (
                            <Button
                                variant="outline"
                                disabled={setup.processing}
                                onClick={() =>
                                    setup.post(catalog.url(organization.id))
                                }
                            >
                                Set up graph types
                            </Button>
                        )}
                    </div>
                    {setup.errors.graph && (
                        <p
                            role="alert"
                            className="text-sm text-destructive-foreground"
                        >
                            {setup.errors.graph}
                        </p>
                    )}
                </section>
            ) : (
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">
                            {entities.length} entities · {relationships.length}{' '}
                            directed relationships
                        </p>
                        <div
                            className="flex gap-2"
                            role="group"
                            aria-label="Graph view"
                        >
                            <Button
                                size="sm"
                                variant={
                                    view === 'map' ? 'secondary' : 'outline'
                                }
                                aria-pressed={view === 'map'}
                                onClick={() => setView('map')}
                            >
                                <Network /> Map
                            </Button>
                            <Button
                                size="sm"
                                variant={
                                    view === 'list' ? 'secondary' : 'outline'
                                }
                                aria-pressed={view === 'list'}
                                onClick={() => setView('list')}
                            >
                                <List /> Structured list
                            </Button>
                        </div>
                    </div>
                    {view === 'map' ? (
                        <>
                            <p className="text-sm text-muted-foreground">
                                Arrows point from provider to dependent. Dashed
                                arrows show context relationships.
                            </p>
                            <NexusGraphCanvas
                                entities={entities}
                                relationships={relationships}
                                types={typesById}
                                onSelectEntity={selectEntity}
                                onSelectRelationship={selectRelationship}
                            />
                        </>
                    ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                            <section className="rounded-xl border bg-card p-4">
                                <h2 className="mb-3 font-semibold">Entities</h2>
                                <ul className="divide-y">
                                    {entities.map((item) => (
                                        <li className="py-2" key={item.id}>
                                            <Button
                                                variant="link"
                                                className="h-auto p-0 text-left whitespace-normal"
                                                onClick={() =>
                                                    selectEntity(item.id)
                                                }
                                            >
                                                {item.label}
                                            </Button>
                                            <p className="text-sm text-muted-foreground">
                                                {
                                                    entityTypes.find(
                                                        ({ id }) =>
                                                            id ===
                                                            item.entity_type_id,
                                                    )?.label
                                                }{' '}
                                                · {item.state}
                                                {item.capacity !== null
                                                    ? ` · ${item.capacity} periods/week capacity`
                                                    : item.demand !== null
                                                      ? ` · ${item.demand} periods/week demand`
                                                      : ''}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                            <section className="rounded-xl border bg-card p-4">
                                <h2 className="mb-3 font-semibold">
                                    Provider → dependent
                                </h2>
                                {relationships.length === 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        No relationships yet.
                                    </p>
                                )}
                                <ul className="divide-y">
                                    {relationships.map((edge) => {
                                        const group = edge.group_id
                                            ? groupById.get(edge.group_id)
                                            : undefined;
                                        return (
                                            <li className="py-2" key={edge.id}>
                                                <Button
                                                    variant="link"
                                                    className="h-auto p-0 text-left whitespace-normal"
                                                    onClick={() =>
                                                        selectRelationship(
                                                            edge.id,
                                                        )
                                                    }
                                                >
                                                    {describeEdge(edge)}
                                                </Button>
                                                <p className="text-sm text-muted-foreground">
                                                    {
                                                        typesById.get(
                                                            edge.type_id,
                                                        )?.label
                                                    }
                                                    {group
                                                        ? ` · ${group.code} (${group.semantics})`
                                                        : ''}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        </div>
                    )}
                </section>
            )}
            <Dialog
                open={selection !== null}
                onOpenChange={(isOpen) => {
                    if (!isOpen) close();
                }}
            >
                {selection && (
                    <DialogContent
                        className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"
                        onCloseAutoFocus={(event) => {
                            if (returnFocus.current?.isConnected) {
                                event.preventDefault();
                                returnFocus.current.focus();
                            }
                        }}
                    >
                        <div className="space-y-2 pr-6">
                            <DialogTitle>
                                {entity
                                    ? `Edit ${entity.label}`
                                    : relationship
                                      ? describeEdge(relationship)
                                      : `Add ${selection.record}`}
                            </DialogTitle>
                            <DialogDescription>
                                {selection.record === 'relationship'
                                    ? 'Select the provider and dependent in that order.'
                                    : 'Set the entity type, state and any weekly quantity.'}
                            </DialogDescription>
                        </div>
                        {selection.record === 'entity' ? (
                            <EntityForm
                                key={selection.id ?? 'new-entity'}
                                url={saveEntity.url(organization.id)}
                                types={entityTypes}
                                entity={entity}
                                onSaved={close}
                            />
                        ) : (
                            <RelationshipForm
                                key={selection.id ?? 'new-relationship'}
                                url={saveRelationship.url(organization.id)}
                                types={relationshipTypes}
                                entities={entities}
                                relationship={relationship}
                                group={relationshipGroup}
                                onSaved={close}
                            />
                        )}
                        {selection.id && (
                            <RemovalForm
                                key={selection.id}
                                url={remove.url(organization.id)}
                                record={selection.record}
                                id={selection.id}
                                onRemoved={close}
                                incident={
                                    selection.record === 'entity'
                                        ? relationships
                                              .filter(
                                                  (edge) =>
                                                      edge.provider_id ===
                                                          selection.id ||
                                                      edge.dependent_id ===
                                                          selection.id,
                                              )
                                              .map(describeEdge)
                                        : []
                                }
                            />
                        )}
                    </DialogContent>
                )}
            </Dialog>
        </div>
    );
}

NexusGraph.layout = ({ organization }: Props) => ({
    breadcrumbs: [
        { title: 'Organisations', href: index() },
        {
            title: 'Nexus Graph',
            href: graph(organization.id),
        },
    ],
});
