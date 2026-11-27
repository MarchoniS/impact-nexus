import { Link, usePage } from '@inertiajs/react';
import {
    Building2,
    FlaskConical,
    LayoutGrid,
    Network,
    Settings,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { graph, index, simulations } from '@/routes/organizations';
import { edit } from '@/routes/profile';
import type { NavItem } from '@/types';
import type { WorkspaceProps } from '@/types/workspace';

const mainNavItems: NavItem[] = [
    { title: 'Overview', href: dashboard(), icon: LayoutGrid },
    { title: 'Organisations', href: index(), icon: Building2 },
    { title: 'Settings', href: edit(), icon: Settings },
];

export function AppSidebar() {
    const { workspace } = usePage<WorkspaceProps>().props;
    const active = workspace.active;
    const items = active
        ? [
              ...mainNavItems.slice(0, 2),
              {
                  title: 'Nexus Graph',
                  href: graph(active.id),
                  icon: Network,
              },
              {
                  title: 'Impact Studio',
                  href: simulations(active.id),
                  icon: FlaskConical,
              },
              ...mainNavItems.slice(2),
          ]
        : mainNavItems;

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-b px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()}>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="pt-4">
                <nav aria-label="Main navigation">
                    <NavMain items={items} />
                </nav>
            </SidebarContent>
            <SidebarFooter className="border-t">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
