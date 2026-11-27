import { useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
    Entity,
    EntityType,
    Group,
    Relationship,
    RelationshipType,
} from '@/types/graph';

const selectClass =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm';
const codes = (text: string) =>
    text
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);

function Field({
    id,
    label,
    children,
}: {
    id: string;
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}

function Errors({ errors }: { errors: Record<string, string> }) {
    if (Object.keys(errors).length === 0) return null;
    return (
        <ul
            role="alert"
            className="list-inside list-disc space-y-1 text-sm text-destructive-foreground"
        >
            {Object.entries(errors).map(([key, message]) => (
                <li key={key}>{message}</li>
            ))}
        </ul>
    );
}

export function EntityForm({
    url,
    types,
    entity,
    onSaved,
}: {
    url: string;
    types: EntityType[];
    entity?: Entity;
    onSaved: () => void;
}) {
    const form = useForm({
        id: entity?.id,
        entity_type_id: entity?.entity_type_id ?? types[0]?.id ?? '',
        code: entity?.code ?? '',
        label: entity?.label ?? '',
        state: entity?.state ?? 'running',
        criticality: entity?.criticality ?? 1,
        capacity: entity?.capacity?.toString() ?? '',
        demand: entity?.demand?.toString() ?? '',
        qualifications: entity?.attributes.qualifications?.join(', ') ?? '',
    });
    const { data, setData } = form;
    const acceptsQualifications = !!types.find(
        ({ id }) => id === data.entity_type_id,
    )?.attribute_schema.qualifications;
    return (
        <form
            className="space-y-4"
            onSubmit={(event) => {
                event.preventDefault();
                form.transform(({ qualifications, ...input }) => ({
                    ...input,
                    unit:
                        input.capacity !== '' || input.demand !== ''
                            ? 'periods-per-week'
                            : null,
                    attributes: acceptsQualifications
                        ? { qualifications: codes(qualifications) }
                        : {},
                }));
                form.post(url, { preserveScroll: true, onSuccess: onSaved });
            }}
        >
            <div className="grid gap-3 sm:grid-cols-2">
                <Field id="entity-type" label="Entity type">
                    <select
                        id="entity-type"
                        className={selectClass}
                        value={data.entity_type_id}
                        onChange={(event) =>
                            setData('entity_type_id', event.target.value)
                        }
                        required
                    >
                        {types.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field id="entity-code" label="Code">
                    <Input
                        id="entity-code"
                        value={data.code}
                        onChange={(event) =>
                            setData('code', event.target.value)
                        }
                        maxLength={80}
                        required
                    />
                </Field>
                <Field id="entity-label" label="Label">
                    <Input
                        id="entity-label"
                        value={data.label}
                        onChange={(event) =>
                            setData('label', event.target.value)
                        }
                        maxLength={120}
                        required
                    />
                </Field>
                <Field id="entity-state" label="Intrinsic state">
                    <select
                        id="entity-state"
                        className={selectClass}
                        value={data.state}
                        onChange={(event) =>
                            setData(
                                'state',
                                event.target.value === 'unavailable'
                                    ? 'unavailable'
                                    : 'running',
                            )
                        }
                    >
                        <option value="running">Running</option>
                        <option value="unavailable">Unavailable</option>
                    </select>
                </Field>
                <Field id="entity-capacity" label="Capacity (periods/week)">
                    <Input
                        id="entity-capacity"
                        type="number"
                        min={0}
                        max={10000}
                        value={data.capacity}
                        onChange={(event) => {
                            setData('capacity', event.target.value);
                            if (event.target.value !== '')
                                setData('demand', '');
                        }}
                    />
                </Field>
                <Field id="entity-demand" label="Demand (periods/week)">
                    <Input
                        id="entity-demand"
                        type="number"
                        min={0}
                        max={10000}
                        value={data.demand}
                        onChange={(event) => {
                            setData('demand', event.target.value);
                            if (event.target.value !== '')
                                setData('capacity', '');
                        }}
                    />
                </Field>
                <Field id="entity-criticality" label="Criticality (1–5)">
                    <Input
                        id="entity-criticality"
                        type="number"
                        min={1}
                        max={5}
                        required
                        value={data.criticality}
                        onChange={(event) =>
                            setData('criticality', Number(event.target.value))
                        }
                    />
                </Field>
                {acceptsQualifications && (
                    <Field
                        id="entity-qualifications"
                        label="Qualification codes, comma-separated"
                    >
                        <Input
                            id="entity-qualifications"
                            value={data.qualifications}
                            onChange={(event) =>
                                setData('qualifications', event.target.value)
                            }
                            placeholder="maths, science"
                            required
                        />
                    </Field>
                )}
            </div>
            <Errors errors={form.errors} />
            <Button type="submit" disabled={form.processing}>
                {entity ? 'Save entity' : 'Create entity'}
            </Button>
        </form>
    );
}

export function RelationshipForm({
    url,
    types,
    entities,
    relationship,
    group,
    onSaved,
}: {
    url: string;
    types: RelationshipType[];
    entities: Entity[];
    relationship?: Relationship;
    group?: Group;
    onSaved: () => void;
}) {
    const form = useForm({
        id: relationship?.id,
        type_id: relationship?.type_id ?? '',
        provider_id: relationship?.provider_id ?? '',
        dependent_id: relationship?.dependent_id ?? '',
        group_code: group?.code ?? '',
        semantics: group?.semantics === 'ANY' ? 'ANY' : 'ALL',
        qualifications: group?.requirements.qualifications?.join(', ') ?? '',
        pair_limit: relationship?.pair_limit?.toString() ?? '',
        remove_empty_group: false,
    });
    const { data, setData } = form;
    const kind = types.find(({ id }) => id === data.type_id)?.kind;
    const allocation = kind === 'allocation';
    const grouped = allocation || kind === 'operational';

    return (
        <form
            className="space-y-4"
            onSubmit={(event) => {
                event.preventDefault();
                form.transform(({ qualifications, ...input }) => ({
                    ...input,
                    group_code: grouped ? input.group_code : null,
                    semantics: allocation
                        ? 'THRESHOLD'
                        : grouped
                          ? input.semantics
                          : null,
                    qualifications: allocation ? codes(qualifications) : [],
                    pair_limit: allocation ? input.pair_limit : null,
                }));
                form.post(url, { preserveScroll: true, onSuccess: onSaved });
            }}
        >
            <div className="grid gap-3 sm:grid-cols-2">
                <Field id="edge-type" label="Relationship type">
                    <select
                        id="edge-type"
                        className={selectClass}
                        value={data.type_id}
                        onChange={(event) =>
                            setData('type_id', event.target.value)
                        }
                        required
                    >
                        <option value="" disabled>
                            Choose a type
                        </option>
                        {types.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.label} ({type.kind})
                            </option>
                        ))}
                    </select>
                </Field>
                <Field id="edge-provider" label="Provider">
                    <select
                        id="edge-provider"
                        className={selectClass}
                        value={data.provider_id}
                        onChange={(event) =>
                            setData('provider_id', event.target.value)
                        }
                        required
                    >
                        <option value="" disabled>
                            Choose a provider
                        </option>
                        {entities.map((entity) => (
                            <option key={entity.id} value={entity.id}>
                                {entity.label}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field id="edge-dependent" label="Dependent">
                    <select
                        id="edge-dependent"
                        className={selectClass}
                        value={data.dependent_id}
                        onChange={(event) =>
                            setData('dependent_id', event.target.value)
                        }
                        required
                    >
                        <option value="" disabled>
                            Choose a dependent
                        </option>
                        {entities.map((entity) => (
                            <option key={entity.id} value={entity.id}>
                                {entity.label}
                            </option>
                        ))}
                    </select>
                </Field>
                {grouped && (
                    <Field id="edge-group" label="Dependency group code">
                        <Input
                            id="edge-group"
                            value={data.group_code}
                            onChange={(event) =>
                                setData('group_code', event.target.value)
                            }
                            maxLength={40}
                            required
                        />
                    </Field>
                )}
                {kind === 'operational' && (
                    <Field id="edge-semantics" label="Group semantics">
                        <select
                            id="edge-semantics"
                            className={selectClass}
                            value={data.semantics}
                            onChange={(event) =>
                                setData(
                                    'semantics',
                                    event.target.value === 'ANY'
                                        ? 'ANY'
                                        : 'ALL',
                                )
                            }
                        >
                            <option value="ALL">ALL providers</option>
                            <option value="ANY">ANY provider</option>
                        </select>
                    </Field>
                )}
                {allocation && (
                    <>
                        <Field
                            id="edge-qualifications"
                            label="Required qualifications, comma-separated"
                        >
                            <Input
                                id="edge-qualifications"
                                value={data.qualifications}
                                onChange={(event) =>
                                    setData(
                                        'qualifications',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field
                            id="edge-limit"
                            label="Pair limit (periods/week)"
                        >
                            <Input
                                id="edge-limit"
                                type="number"
                                min={0}
                                max={10000}
                                value={data.pair_limit}
                                onChange={(event) =>
                                    setData('pair_limit', event.target.value)
                                }
                            />
                        </Field>
                    </>
                )}
            </div>
            {group && (
                <Label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={data.remove_empty_group}
                        onChange={(event) =>
                            setData('remove_empty_group', event.target.checked)
                        }
                    />{' '}
                    Remove the previous group if this edit leaves it empty
                </Label>
            )}
            <Errors errors={form.errors} />
            <Button type="submit" disabled={form.processing}>
                {relationship ? 'Save relationship' : 'Create relationship'}
            </Button>
        </form>
    );
}

export function RemovalForm({
    url,
    record,
    id,
    incident,
    onRemoved,
}: {
    url: string;
    record: 'entity' | 'relationship';
    id: string;
    incident: string[];
    onRemoved: () => void;
}) {
    const form = useForm({ record, id, remove_empty_group: false });
    return (
        <form
            className="space-y-3 border-t pt-4"
            onSubmit={(event) => {
                event.preventDefault();
                form.delete(url, {
                    preserveScroll: true,
                    onSuccess: onRemoved,
                });
            }}
        >
            {incident.length > 0 && (
                <ul className="list-inside list-disc text-sm">
                    {incident.map((label, index) => (
                        <li key={index}>{label}</li>
                    ))}
                </ul>
            )}
            <Label className="flex items-center gap-2">
                <input
                    type="checkbox"
                    checked={form.data.remove_empty_group}
                    onChange={(event) =>
                        form.setData('remove_empty_group', event.target.checked)
                    }
                />
                {record === 'entity'
                    ? 'Also remove listed relationships and any groups they leave empty'
                    : 'Remove the dependency group if it becomes empty'}
            </Label>
            <Errors errors={form.errors} />
            <Button
                type="submit"
                variant="destructive"
                disabled={form.processing}
            >
                Remove {record}
            </Button>
        </form>
    );
}
