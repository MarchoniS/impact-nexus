import { Breadcrumbs } from '@/components/breadcrumbs';
import OrganizationSwitcher from '@/components/organization-switcher';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItem[];
}) {
    return (
        <header className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b bg-card px-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                <SidebarTrigger />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <OrganizationSwitcher />
        </header>
    );
}
