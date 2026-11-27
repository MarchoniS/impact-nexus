import { Form } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store, update } from '@/routes/organizations';
import type { Organization } from '@/types/workspace';

export default function OrganizationForm({
    organization,
}: {
    organization?: Organization;
}) {
    return (
        <Form
            {...(organization ? update.form(organization.id) : store.form())}
            className="space-y-4"
            options={{ preserveScroll: true }}
        >
            {({ errors, processing, recentlySuccessful }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="organization-name">Name</Label>
                        <Input
                            id="organization-name"
                            name="name"
                            defaultValue={organization?.name}
                            maxLength={120}
                            required
                            aria-invalid={!!errors.name}
                            aria-describedby={
                                errors.name ? 'name-error' : undefined
                            }
                        />
                        <InputError id="name-error" message={errors.name} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="organization-slug">Slug</Label>
                        <Input
                            id="organization-slug"
                            name="slug"
                            defaultValue={organization?.slug}
                            maxLength={120}
                            required
                            pattern="[a-z0-9]+(-[a-z0-9]+)*"
                            aria-invalid={!!errors.slug}
                            aria-describedby={
                                errors.slug
                                    ? 'slug-hint slug-error'
                                    : 'slug-hint'
                            }
                        />
                        <p
                            id="slug-hint"
                            className="text-sm text-muted-foreground"
                        >
                            Use lowercase letters and numbers, separated by
                            hyphens.
                        </p>
                        <InputError id="slug-error" message={errors.slug} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            {organization
                                ? 'Save changes'
                                : 'Create organisation'}
                        </Button>
                        <span
                            role="status"
                            className="text-sm text-muted-foreground"
                        >
                            {processing
                                ? 'Saving…'
                                : recentlySuccessful
                                  ? 'Saved.'
                                  : ''}
                        </span>
                    </div>
                </>
            )}
        </Form>
    );
}
