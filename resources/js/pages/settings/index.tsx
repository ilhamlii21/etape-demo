import { Head, Link, usePage } from '@inertiajs/react';
import { User, Shield, Palette, ChevronRight } from 'lucide-react';
import React from 'react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import type { User as UserType } from '@/types/dashboard';

const SETTINGS_SECTIONS = [
    {
        id: 'profile',
        title: 'Profil Saya',
        description:
            'Perbarui nama lengkap, alamat email, dan informasi kontak akun Anda.',
        href: '/settings/profile',
        icon: User,
    },
    {
        id: 'security',
        title: 'Keamanan Akun',
        description:
            'Kelola kata sandi, passkey biometrik, dan autentikasi dua faktor.',
        href: '/settings/security',
        icon: Shield,
    },
    {
        id: 'appearance',
        title: 'Tema & Tampilan',
        description:
            'Sesuaikan preferensi tema antarmuka terang, gelap, atau sinkronisasi sistem.',
        href: '/settings/appearance',
        icon: Palette,
    },
];

export default function SettingsIndex() {
    const page = usePage();
    const user = page.props.auth.user as UserType | undefined;

    const formatRole = (role?: string) => {
        switch (role) {
            case 'super_admin':
                return 'Super Admin';
            case 'admin_pusat':
                return 'Admin Pusat';
            case 'admin_chapter':
                return 'Admin Chapter';
            case 'petani':
                return 'Petani Mitra';
            default:
                return 'Pengguna';
        }
    };

    return (
        <DashboardLayout>
            <Head title="Pengaturan Akun - ETAPE BMS" />

            <div className="max-w-4xl pb-12">
                {/* Header Title */}
                <div className="mb-4 sm:mb-6">
                    <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Pengaturan Akun
                    </h1>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                        Pusat pengelolaan profil, keamanan, dan preferensi akun
                        Anda.
                    </p>
                </div>

                {/* User Identity Card */}
                <div className="mb-6 flex items-center justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm sm:p-5">
                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-bold text-primary sm:size-12 sm:text-lg">
                            {(user?.nama || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
                                {user?.nama || 'Pengguna'}
                            </h2>
                            <p className="truncate text-xs text-muted-foreground">
                                {user?.email}
                            </p>
                            {user?.chapter_pasar?.nama && (
                                <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">
                                    {user.chapter_pasar.nama}
                                </p>
                            )}
                        </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                        {formatRole(user?.role)}
                    </span>
                </div>

                {/* Settings Menu List (Unified Card Group) */}
                <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm">
                    <div className="border-b border-border/60 bg-muted/40 px-4 py-2.5 text-[11px] font-bold text-muted-foreground">
                        Menu Preferensi
                    </div>
                    <div className="divide-y divide-border/60">
                        {SETTINGS_SECTIONS.map((section) => {
                            const Icon = section.icon;

                            return (
                                <Link
                                    key={section.id}
                                    href={section.href}
                                    className="group flex w-full items-center justify-between p-3.5 text-left transition-colors duration-150 hover:bg-muted/40 sm:p-4"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-transform duration-150 group-hover:scale-105 group-hover:bg-muted/80 group-hover:text-foreground">
                                            <Icon className="size-4.5" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="truncate text-xs font-bold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                                                {section.title}
                                            </h3>
                                            <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                {section.description}
                                            </p>
                                        </div>
                                    </div>

                                    <ChevronRight className="ml-2 size-4 shrink-0 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
