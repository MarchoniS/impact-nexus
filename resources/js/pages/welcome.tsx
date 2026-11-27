import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login, register } from '@/routes';
import type { User } from '@/types';

export default function Welcome() {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;

    return (
        <main className="flex min-h-svh flex-col bg-slate-950 text-white">
            <Head title="ImpactNexus" />
            <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
                <div className="flex items-center gap-3 font-semibold">
                    <AppLogoIcon className="size-10" /> ImpactNexus
                </div>
                <Link
                    href={auth.user ? dashboard() : login()}
                    className="text-sm font-medium text-teal-200 hover:underline"
                >
                    {auth.user ? 'Open overview' : 'Log in'}
                </Link>
            </header>
            <section className="relative isolate flex flex-1 items-center overflow-hidden border-t border-slate-800 bg-[radial-gradient(ellipse_at_top_right,#312e81,transparent_64%)]">
                <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-32">
                    <h1 className="max-w-3xl text-5xl leading-tight font-semibold tracking-tight sm:text-7xl">
                        See the impact.
                        <br />
                        <span className="text-teal-300">
                            Shape the outcome.
                        </span>
                    </h1>
                    <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
                        Model operational dependencies, explore the consequences
                        of change and evaluate recovery options before acting.
                    </p>
                    <Button
                        asChild
                        size="lg"
                        className="mt-8 bg-teal-300 text-slate-950 hover:bg-teal-200"
                    >
                        <Link href={auth.user ? dashboard() : register()}>
                            {auth.user ? 'Open overview' : 'Create an account'}{' '}
                            <ArrowRight aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
            </section>
        </main>
    );
}
