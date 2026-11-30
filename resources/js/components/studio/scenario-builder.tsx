import { Link, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Play, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { graph, simulations } from '@/routes/organizations';
import { capture, store } from '@/routes/organizations/simulations';
import type { StudioProps } from '@/types/studio';

export const selectStyle =
    'h-9 min-w-0 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
type EventRow = { key: string; action: 'set_unavailable'; entity_id: string };
const row = (entity_id = ''): EventRow => ({
    key: crypto.randomUUID(),
    action: 'set_unavailable',
    entity_id,
});
const templateDefinitions = [
    { name: 'Teacher shortage', type: 'teacher', targets: ['Alder'] },
    {
        name: 'Multiple teachers unavailable',
        type: 'teacher',
        targets: ['Alder', 'Birch'],
    },
    {
        name: 'Primary server failure',
        type: 'server',
        targets: ['Primary server'],
    },
];

export default function ScenarioBuilder({
    organization,
    source,
    snapshots,
    selected,
    duplicate,
    inspect,
    onSubmitting,
}: Pick<
    StudioProps,
    'organization' | 'source' | 'snapshots' | 'selected' | 'duplicate'
> & {
    inspect: (id: string) => void;
    onSubmitting: (busy: boolean) => void;
}) {
    const form = useForm({
        name: selected
            ? duplicate && selected.scenario.length <= 110
                ? 'Copy of ' + selected.scenario
                : selected.scenario
            : '',
        description: selected?.description ?? '',
        events: [] as { action: 'set_unavailable'; entity_id: string }[],
        snapshot_id: source.id,
        idempotency_key: '',
    });
    const captureForm = useForm({});
    const [events, setEvents] = useState<EventRow[]>(() =>
        duplicate && selected ? selected.targets.map(row) : [],
    );
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [requestError, setRequestError] = useState('');
    const [captureError, setCaptureError] = useState('');
    const submitKey = useRef('');
    const submitted = useRef(false);
    const [drafting, setDrafting] = useState(!selected || duplicate);
    const typeIndex = new Map(
        source.entity_types.map((item) => [item.id, item]),
    );
    const targets = source.entities
        .filter(({ state }) => state === 'running')
        .sort((a, b) => a.label.localeCompare(b.label));
    const entityIndex = new Map(source.entities.map((item) => [item.id, item]));
    const matches = targets.filter(
        (item) =>
            (!type || item.type_id === type) &&
            item.label.toLowerCase().includes(search.trim().toLowerCase()),
    );
    const templateOptions = templateDefinitions.flatMap((template) => {
        const matches = template.targets.map((label) =>
            targets.filter(
                (item) =>
                    item.label === label &&
                    typeIndex.get(item.type_id)?.code === template.type,
            ),
        );
        return matches.every((items) => items.length === 1)
            ? [{ name: template.name, ids: matches.map(([item]) => item.id) }]
            : [];
    });
    const canSubmit =
        form.data.name.trim() !== '' &&
        events.length > 0 &&
        events.length <= 20 &&
        events.every(
            ({ entity_id }) => entityIndex.get(entity_id)?.state === 'running',
        );
    const snapshotOptions =
        source.id && !snapshots.some(({ id }) => id === source.id)
            ? [{ id: source.id, graph_revision: source.revision }, ...snapshots]
            : snapshots;
    function changed(next: EventRow[]) {
        submitKey.current = '';
        setEvents(next);
        form.clearErrors();
    }
    function move(index: number, offset: number) {
        const next = [...events];
        [next[index], next[index + offset]] = [
            next[index + offset],
            next[index],
        ];
        changed(next);
    }
    return (
        <section
            aria-labelledby="builder-heading"
            id="scenario-builder"
            className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground"
        >
            <h2 id="builder-heading" className="text-base font-semibold">
                Scenario Builder
            </h2>
            <div className="mt-4 space-y-2">
                <Label htmlFor="studio-snapshot">Graph source</Label>
                <select
                    id="studio-snapshot"
                    className={selectStyle}
                    value={source.id ?? ''}
                    disabled={form.processing || captureForm.processing}
                    onChange={(event) =>
                        router.get(
                            simulations.url(organization.id),
                            event.target.value
                                ? { snapshot: event.target.value }
                                : {},
                        )
                    }
                >
                    <option value="">
                        Current organisation · capture on run
                    </option>
                    {snapshotOptions.map(({ id, graph_revision }) => (
                        <option key={id} value={id}>
                            Revision {graph_revision} · {id.slice(0, 8)}
                        </option>
                    ))}
                </select>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                        captureForm.processing ||
                        form.processing ||
                        !source.entities.length
                    }
                    onClick={() => {
                        setCaptureError('');
                        captureForm.post(capture.url(organization.id), {
                            preserveScroll: true,
                            onHttpException: (response) => {
                                if (response.status !== 429) return;
                                setCaptureError(
                                    'Snapshot capture is temporarily rate limited. Wait a minute and try again.',
                                );
                                return false;
                            },
                        });
                    }}
                >
                    {captureForm.processing
                        ? 'Capturing…'
                        : 'Capture current graph'}
                </Button>
                {captureError && (
                    <p
                        className="text-sm text-destructive-foreground"
                        role="alert"
                    >
                        {captureError}
                    </p>
                )}
                {Object.values(captureForm.errors)
                    .filter(
                        (message): message is string =>
                            typeof message === 'string',
                    )
                    .map((message) => (
                        <p
                            className="text-sm text-destructive-foreground"
                            role="alert"
                            key={message}
                        >
                            {message}
                        </p>
                    ))}
            </div>
            {!drafting && selected ? (
                <div className="mt-4 space-y-3 text-sm">
                    <p className="font-medium">{selected.scenario}</p>
                    {selected.description && (
                        <p className="wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                            {selected.description}
                        </p>
                    )}
                    <ol className="list-decimal space-y-1 pl-5">
                        {selected.targets.map((id) => (
                            <li key={id}>
                                Set{' '}
                                <button
                                    type="button"
                                    className="text-primary underline"
                                    onClick={() => inspect(id)}
                                >
                                    {entityIndex.get(id)?.label ?? id}
                                </button>{' '}
                                unavailable
                            </li>
                        ))}
                    </ol>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            changed(selected.targets.map(row));
                            setDrafting(true);
                            form.setData(
                                'name',
                                selected.scenario.length > 110
                                    ? selected.scenario
                                    : 'Copy of ' + selected.scenario,
                            );
                        }}
                    >
                        Duplicate scenario
                    </Button>
                </div>
            ) : !source.entities.length ? (
                <p className="mt-4 text-sm text-muted-foreground">
                    Add entities or load the synthetic school in{' '}
                    <Link
                        href={graph(organization.id)}
                        className="text-primary underline"
                    >
                        Nexus Graph
                    </Link>
                    .
                </p>
            ) : (
                <form
                    className="mt-4 space-y-4"
                    aria-busy={form.processing}
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!canSubmit || submitted.current) return;
                        submitted.current = true;
                        setRequestError('');
                        submitKey.current ||= crypto.randomUUID();
                        form.transform((data) => ({
                            ...data,
                            idempotency_key: submitKey.current,
                            events: events.map(({ action, entity_id }) => ({
                                action,
                                entity_id,
                            })),
                        }));
                        form.post(store.url(organization.id), {
                            preserveScroll: true,
                            onStart: () => onSubmitting(true),
                            onNetworkError: () => {
                                setRequestError(
                                    'The connection ended before a response. Submit again to reopen the same run if it was received.',
                                );
                                return false;
                            },
                            onHttpException: (response) => {
                                if (response.status === 429) {
                                    setRequestError(
                                        'The simulation request limit was reached. Wait a minute and try again.',
                                    );
                                    return false;
                                }
                                if (response.status === 409) {
                                    setRequestError(
                                        'This submission changed after its first attempt. Open the saved run from history or edit the scenario to start a new run.',
                                    );
                                    return false;
                                }
                            },
                            onFinish: () => {
                                submitted.current = false;
                                onSubmitting(false);
                            },
                        });
                    }}
                >
                    <fieldset
                        disabled={form.processing}
                        className="min-w-0 space-y-4"
                    >
                        {templateOptions.length > 0 && (
                            <div className="space-y-2">
                                <Label htmlFor="studio-template">
                                    Scenario template
                                </Label>
                                <select
                                    id="studio-template"
                                    className={selectStyle}
                                    value=""
                                    onChange={(event) => {
                                        const template = templateOptions.find(
                                            ({ name }) =>
                                                name === event.target.value,
                                        );
                                        if (!template) return;
                                        form.setData('name', template.name);
                                        changed(template.ids.map(row));
                                        inspect(template.ids[0]);
                                    }}
                                >
                                    <option value="">
                                        Choose a synthetic scenario
                                    </option>
                                    {templateOptions.map(({ name }) => (
                                        <option key={name}>{name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="studio-name">Scenario name</Label>
                            <Input
                                id="studio-name"
                                required
                                maxLength={120}
                                value={form.data.name}
                                onChange={(e) => {
                                    submitKey.current = '';
                                    form.setData('name', e.target.value);
                                }}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="studio-description">
                                Description (optional)
                            </Label>
                            <textarea
                                id="studio-description"
                                maxLength={1000}
                                rows={2}
                                className={selectStyle + ' h-auto py-2'}
                                value={form.data.description}
                                onChange={(e) => {
                                    submitKey.current = '';
                                    form.setData('description', e.target.value);
                                }}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="studio-entity-search">
                                Search targets
                            </Label>
                            <Input
                                type="search"
                                id="studio-entity-search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                            <Label htmlFor="studio-entity-type">
                                Entity type
                            </Label>
                            <select
                                id="studio-entity-type"
                                className={selectStyle}
                                value={type}
                                onChange={(event) =>
                                    setType(event.target.value)
                                }
                            >
                                <option value="">All types</option>
                                {source.entity_types.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.label ?? item.code}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <ol
                            className="space-y-3"
                            aria-label="Scenario events in order"
                        >
                            {events.map((entry, index) => (
                                <li
                                    key={entry.key}
                                    className="space-y-2 rounded-lg border p-2"
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <span className="text-sm font-medium">
                                            Event {index + 1}
                                        </span>
                                        <div className="flex gap-1">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Move event ${index + 1} up`}
                                                disabled={index === 0}
                                                onClick={() => move(index, -1)}
                                            >
                                                <ArrowUp />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Move event ${index + 1} down`}
                                                disabled={
                                                    index === events.length - 1
                                                }
                                                onClick={() => move(index, 1)}
                                            >
                                                <ArrowDown />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Remove event ${index + 1}`}
                                                onClick={() =>
                                                    changed(
                                                        events.filter(
                                                            (item) =>
                                                                item.key !==
                                                                entry.key,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </div>
                                    <Label
                                        className="sr-only"
                                        htmlFor={entry.key + '-action'}
                                    >
                                        Event {index + 1} type
                                    </Label>
                                    <select
                                        id={entry.key + '-action'}
                                        className={selectStyle}
                                        defaultValue={entry.action}
                                    >
                                        <option value="set_unavailable">
                                            Set unavailable
                                        </option>
                                    </select>
                                    <Label
                                        className="sr-only"
                                        htmlFor={entry.key + '-target'}
                                    >
                                        Event {index + 1} entity
                                    </Label>
                                    <select
                                        id={entry.key + '-target'}
                                        className={selectStyle}
                                        value={entry.entity_id}
                                        required
                                        onChange={(event) => {
                                            const entity_id =
                                                event.target.value;
                                            changed(
                                                events.map((item) =>
                                                    item.key === entry.key
                                                        ? { ...item, entity_id }
                                                        : item,
                                                ),
                                            );
                                            if (entity_id) inspect(entity_id);
                                        }}
                                    >
                                        <option value="">
                                            Select an entity
                                        </option>
                                        {targets
                                            .filter(
                                                (item) =>
                                                    item.id ===
                                                        entry.entity_id ||
                                                    (matches.includes(item) &&
                                                        !events.some(
                                                            (other) =>
                                                                other.entity_id ===
                                                                item.id,
                                                        )),
                                            )
                                            .map(({ id, label }) => (
                                                <option value={id} key={id}>
                                                    {label}
                                                </option>
                                            ))}
                                    </select>
                                </li>
                            ))}
                        </ol>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                                events.length >= 20 ||
                                targets.length <= events.length
                            }
                            onClick={() => changed([...events, row()])}
                        >
                            <Plus /> Add event
                        </Button>
                        <p className="text-xs text-muted-foreground">
                            {events.length}/20 events · Revision{' '}
                            {source.revision}
                        </p>
                    </fieldset>
                    {(Object.keys(form.errors).length > 0 || requestError) && (
                        <div
                            role="alert"
                            className="space-y-1 text-sm text-destructive-foreground"
                        >
                            <p className="font-semibold">Check the scenario</p>
                            {Object.values(form.errors).map((message) => (
                                <p key={message}>{message}</p>
                            ))}
                            {requestError && <p>{requestError}</p>}
                        </div>
                    )}
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={!canSubmit || form.processing}
                    >
                        <Play />{' '}
                        {form.processing ? 'Submitting…' : 'Run simulation'}
                    </Button>
                </form>
            )}
        </section>
    );
}
