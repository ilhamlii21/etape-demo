import { Link } from '@inertiajs/react';
import { User, Shield, Palette, ChevronLeft } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const navItems = [
    {
        title: 'Profil Saya',
        description: 'Perbarui nama, email, dan informasi kontak akun Anda.',
        href: edit(),
        icon: User,
    },
    {
        title: 'Keamanan Akun',
        description:
            'Kelola kata sandi, passkey autentikasi, dan verifikasi 2-faktor.',
        href: editSecurity(),
        icon: Shield,
    },
    {
        title: 'Tema & Tampilan',
        description:
            'Sesuaikan preferensi tampilan antarmuka terang atau gelap.',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const currentItem =
        navItems.find((item) => isCurrentOrParentUrl(item.href)) || navItems[0];

    return (
        <DashboardLayout>
            <div className="max-w-4xl pb-12">
                {/* Mobile Navigation Back to Hub */}
                <div className="mb-3 flex items-center sm:hidden">
                    <Link
                        href="/settings"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <ChevronLeft className="size-3.5" />
                        <span>Pengaturan</span>
                    </Link>
                </div>

                {/* Header Title */}
                <div className="mb-4 sm:mb-6">
                    <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-3xl">
                        <span className="sm:hidden">{currentItem.title}</span>
                        <span className="hidden sm:inline">
                            Pengaturan Akun
                        </span>
                    </h1>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                        <span className="sm:hidden">
                            {currentItem.description}
                        </span>
                        <span className="hidden sm:inline">
                            Kelola profil, keamanan, dan preferensi tampilan.
                        </span>
                    </p>
                </div>

                {/* Desktop Horizontal Segmented Tabs (Hugs content) */}
                <div className="mb-6 hidden w-fit items-center gap-1 rounded-xl border border-border/80 bg-muted/40 p-1 sm:inline-flex">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isCurrentOrParentUrl(item.href);

                        return (
                            <Link
                                key={toUrl(item.href)}
                                href={toUrl(item.href)}
                                className={cn(
                                    'flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-150',
                                    active
                                        ? 'bg-card text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <Icon
                                    className={cn(
                                        'size-3.5',
                                        active
                                            ? 'text-primary'
                                            : 'text-muted-foreground',
                                    )}
                                />
                                <span>{item.title}</span>
                            </Link>
                        );
                    })}
                </div>

                {/* Main Settings Body */}
                <div className="w-full max-w-2xl">{children}</div>
            </div>
        </DashboardLayout>
    );
}
