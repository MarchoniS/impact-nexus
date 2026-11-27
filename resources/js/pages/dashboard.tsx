import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Building2, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { edit, index } from '@/routes/organizations';
import type { WorkspaceProps } from '@/types/workspace';

export default function Dashboard() {
    const { active, options } = usePage<WorkspaceProps>().props.workspace;

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
            <Head title="Overview" />
            <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
            <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-7 text-white sm:p-10">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#312e81,transparent_62%)]"
                />
                <div className="relative max-w-xl space-y-4">
                    <Network
                        aria-hidden="true"
                        className="size-9 text-teal-300"
                    />
                    <h2 className="text-2xl font-semibold tracking-tight break-words sm:text-4xl">
                        {active ? active.name : 'Set up your workspace'}
                    </h2>
                    <p className="max-w-prose text-slate-300">
                        {active
                            ? 'You have owner access to this organisation. Manage its details or switch to another workspace.'
                            : options.length > 0
                              ? 'Use the organisation switcher to open a workspace you own.'
                              : 'Create your first organisation to set up a workspace for modelling operational dependencies.'}
                    </p>
                    <Button
                        asChild
                        className="bg-teal-300 text-slate-950 hover:bg-teal-200"
                    >
                        <Link href={active ? edit(active.id) : index()}>
                            {active
                                ? 'Organisation settings'
                                : options.length > 0
                                  ? 'View organisations'
                                  : 'Create an organisation'}
                            <ArrowUpRight aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
            </section>
            {options.length > 0 && (
                <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                        <Building2
                            aria-hidden="true"
                            className="mt-1 size-5 text-teal-700 dark:text-teal-300"
                        />
                        <div>
                            <h2 className="font-semibold">
                                Your organisations
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Open or manage the workspaces you own.
                            </p>
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={index()}>View organisations</Link>
                    </Button>
                </section>
            )}
        </div>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Overview', href: dashboard() }] };
