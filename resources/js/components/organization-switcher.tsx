import { Link, router, usePage } from '@inertiajs/react';
import { Building2, Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { index, select } from '@/routes/organizations';
import type { WorkspaceProps } from '@/types/workspace';

export default function OrganizationSwitcher() {
    const { active, options } = usePage<WorkspaceProps>().props.workspace;
    const [switching, setSwitching] = useState(false);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={switching}
                    aria-label="Switch organisation"
                >
                    <Building2 aria-hidden="true" />
                    <span className="max-w-24 truncate sm:max-w-48">
                        {switching
                            ? 'Switching…'
                            : (active?.name ?? 'Select organisation')}
                    </span>
                    <ChevronsUpDown aria-hidden="true" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="max-h-72 w-64 overflow-y-auto"
            >
                <DropdownMenuLabel>Your organisations</DropdownMenuLabel>
                {options.map((organization) => (
                    <DropdownMenuItem
                        key={organization.id}
                        disabled={organization.id === active?.id}
                        onSelect={() =>
                            router.visit(select(organization.id), {
                                onStart: () => setSwitching(true),
                                onFinish: () => setSwitching(false),
                            })
                        }
                    >
                        <span className="truncate">{organization.name}</span>
                        {organization.id === active?.id && (
                            <Check className="ml-auto" aria-label="Active" />
                        )}
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={index()}>Manage organisations</Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
