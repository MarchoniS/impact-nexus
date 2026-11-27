import { Head } from '@inertiajs/react';
import OrganizationForm from '@/components/organization-form';
import { edit, index } from '@/routes/organizations';
import type { Organization } from '@/types/workspace';

export default function OrganizationSettings({
    organization,
}: {
    organization: Organization;
}) {
    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
            <Head title="Organisation settings" />
            <h1 className="text-3xl font-semibold tracking-tight">
                Organisation settings
            </h1>
            <section className="max-w-2xl space-y-4 rounded-xl border bg-card p-5 sm:p-6">
                <h2 className="text-lg font-semibold break-words">
                    {organization.name}
                </h2>
                <OrganizationForm
                    key={organization.id}
                    organization={organization}
                />
            </section>
        </div>
    );
}

OrganizationSettings.layout = ({
    organization,
}: {
    organization: Organization;
}) => ({
    breadcrumbs: [
        { title: 'Organisations', href: index() },
        { title: 'Settings', href: edit(organization.id) },
    ],
});
