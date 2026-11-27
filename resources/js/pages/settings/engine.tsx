import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { health as checkHealth } from '@/routes/engine';

type EngineHealth = {
    status: 'ready';
    engine_version: string;
    schema_versions: string[];
};

export default function Engine({ health }: { health: EngineHealth | null }) {
    return (
        <section className="space-y-4 rounded-xl border bg-card p-5">
            <Head title="Engine status" />
            <h2 className="text-lg font-semibold">Nexus Engine</h2>
            <p
                role="status"
                className={
                    health
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-800 dark:text-amber-300'
                }
            >
                {health
                    ? `Ready · version ${health.engine_version}`
                    : 'Engine unavailable or incompatible.'}
            </p>
            <Form {...checkHealth.form()} options={{ preserveScroll: true }}>
                {({ processing }) => (
                    <Button
                        type="submit"
                        variant="outline"
                        disabled={processing}
                    >
                        {processing && <Spinner />}
                        {processing ? 'Checking…' : 'Check again'}
                    </Button>
                )}
            </Form>
        </section>
    );
}

Engine.layout = {
    breadcrumbs: [{ title: 'Engine status', href: checkHealth() }],
};
