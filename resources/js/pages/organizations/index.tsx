import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Building2 } from 'lucide-react';
import OrganizationForm from '@/components/organization-form';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { edit, index, select } from '@/routes/organizations';
import type { Organization, WorkspaceProps } from '@/types/workspace';

type OrganizationPage = {
    data: Organization[];
    prev_page_url: string | null;
    next_page_url: string | null;
};

export default function Organizations({
    organizations,
}: {
    organizations: OrganizationPage;
}) {
    const active = usePage<WorkspaceProps>().props.workspace.active;
    const {
        data,
        prev_page_url: previous,
        next_page_url: next,
    } = organizations;

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
            <Head title="Organisations" />
            <h1 className="text-3xl font-semibold tracking-tight">
                Organisations
            </h1>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                <section className="min-w-0 space-y-4 rounded-xl border bg-card p-5 sm:p-6">
                    <h2 className="text-lg font-semibold">Owned workspaces</h2>
                    {data.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                            <Building2
                                aria-hidden="true"
                                className="mb-3 size-5 text-teal-700 dark:text-teal-300"
                            />
                            You don’t own any organisations yet. Create one to
                            get started.
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {data.map((organization) => (
                                <li
                                    key={organization.id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            className="font-medium break-words underline-offset-4 hover:underline"
                                            href={edit(organization.id)}
                                        >
                                            {organization.name}
                                        </Link>
                                        <p className="text-sm break-words text-muted-foreground">
                                            {organization.slug}
                                        </p>
                                    </div>
                                    {active?.id === organization.id ? (
                                        <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                                            Active workspace
                                        </span>
                                    ) : (
                                        <Form {...select.form(organization.id)}>
                                            {({ processing }) => (
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={processing}
                                                    aria-label={`Open ${organization.name}`}
                                                >
                                                    {processing && <Spinner />}
                                                    Open
                                                </Button>
                                            )}
                                        </Form>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {(previous || next) && (
                        <nav
                            aria-label="Organisation pages"
                            className="flex flex-wrap gap-4 text-sm font-medium"
                        >
                            {previous && (
                                <Link href={previous}>Previous page</Link>
                            )}
                            {next && <Link href={next}>Next page</Link>}
                        </nav>
                    )}
                </section>
                <section className="space-y-4 rounded-xl border bg-card p-5 sm:p-6">
                    <h2 className="text-lg font-semibold">
                        Create an organisation
                    </h2>
                    <OrganizationForm />
                </section>
            </div>
        </div>
    );
}

Organizations.layout = {
    breadcrumbs: [{ title: 'Organisations', href: index() }],
};
