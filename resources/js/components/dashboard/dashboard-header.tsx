import { Link, router, usePage } from '@inertiajs/react';
import {
    Search,
    Bell,
    RotateCw,
    User as UserIcon,
    LogOut,
    Plus,
    Sun,
    Moon,
    Palette,
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { BrandLeafLogo } from '@/components/dashboard/brand-leaf-logo';
import { Button } from '@/components/ui/button';
import { APP_ROUTES, formatRole } from '@/constants';
import { useAppearance } from '@/hooks/use-appearance';
import { clearUserDataCache } from '@/lib/pwa';
import { logout } from '@/routes';
import type { User } from '@/types/dashboard';

interface DashboardHeaderProps {
    user?: User;
    unreadNotificationCount?: number;
    onOpenNotifications: () => void;
    onOpenQuickAdd: () => void;
    onOpenCommandPalette?: () => void;
}

export function DashboardHeader({
    user,
    unreadNotificationCount = 0,
    onOpenNotifications,
    onOpenQuickAdd,
    onOpenCommandPalette,
}: DashboardHeaderProps) {
    usePage();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    // Handler sinkronisasi data manual (reload props secara smooth)
    const handleSync = () => {
        setIsSyncing(true);
        router.reload({
            onFinish: () => {
                setTimeout(() => setIsSyncing(false), 400);
            },
        });
    };

    // Global shortcut Ctrl+K / Cmd+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                onOpenCommandPalette?.();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onOpenCommandPalette]);

    // Click outside to close user menu
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(e.target as Node)
            ) {
                setShowUserMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        void clearUserDataCache().finally(() => {
            router.post(logout.url());
        });
    };

    return (
        <header className="sticky top-0 z-40 flex h-14 w-full shrink-0 items-center justify-between border-b border-border/80 bg-card/85 px-4 backdrop-blur-md transition-colors sm:px-6">
            {/* Left: Mobile Brand Logo or Desktop Command Palette */}
            <div className="flex items-center gap-3">
                {/* Mobile Brand Logo */}
                <Link
                    href={APP_ROUTES.DASHBOARD}
                    className="flex items-center gap-2 transition-opacity hover:opacity-90 lg:hidden"
                >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BrandLeafLogo className="h-5 w-auto shrink-0" />
                    </div>
                    <span className="text-xs font-bold tracking-tight text-foreground sm:text-sm">
                        ETAPE BMS
                    </span>
                </Link>

                {/* Command Palette Trigger Box (Desktop Only) */}
                <button
                    type="button"
                    onClick={onOpenCommandPalette}
                    className="hidden h-8.5 w-64 items-center justify-between rounded-lg border border-border/80 bg-background/60 px-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground md:flex"
                >
                    <div className="flex items-center gap-2">
                        <Search className="size-3.5 shrink-0 opacity-70" />
                        <span className="truncate">Cari atau aksi...</span>
                    </div>
                    <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold opacity-70 sm:inline-block">
                        Ctrl+K
                    </kbd>
                </button>
            </div>

            {/* Right: Actions & User Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
                {/* Tombol Sinkronasi Data */}
                <button
                    type="button"
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    title="Sinkronisasi Data"
                >
                    <RotateCw
                        className={`size-3.5 ${isSyncing ? 'animate-spin text-primary' : ''}`}
                    />
                </button>

                {/* Tombol Notifikasi */}
                <button
                    type="button"
                    onClick={onOpenNotifications}
                    className="relative flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    title="Notifikasi Pengajuan"
                >
                    <Bell className="size-4" />
                    {unreadNotificationCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-extrabold text-white tabular-nums shadow-xs ring-2 ring-card">
                            {unreadNotificationCount > 9
                                ? '9+'
                                : unreadNotificationCount}
                        </span>
                    )}
                </button>

                {/* Tombol Ganti Tema Cepat */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    title={
                        resolvedAppearance === 'dark'
                            ? 'Beralih ke Mode Terang'
                            : 'Beralih ke Mode Gelap'
                    }
                    aria-label="Ganti Tema"
                >
                    {resolvedAppearance === 'dark' ? (
                        <Sun className="size-4 text-status-warning-foreground" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </button>

                {/* Tombol Tambah Data Cepat (Aksi Global Sekunder / Outline) */}
                <Button
                    size="sm"
                    variant="outline"
                    onClick={onOpenQuickAdd}
                    className="hidden gap-1.5 border-border/80 bg-card text-xs font-semibold text-foreground transition-all duration-150 hover:border-primary/40 hover:bg-primary/5 hover:text-primary sm:inline-flex"
                >
                    <Plus className="size-3.5 text-primary" />
                    <span>Tambah Data</span>
                </Button>

                {/* Vertical Divider */}
                <div className="mx-1 h-5 w-px bg-border/80" />

                {/* Profil Pengguna - Non-Clickable di Mobile, Dropdown di Desktop */}
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary select-none md:hidden">
                    {(user?.nama || 'U').charAt(0).toUpperCase()}
                </div>

                <div ref={userMenuRef} className="relative hidden md:block">
                    <button
                        type="button"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-2 rounded-lg p-1 text-left transition-all hover:bg-muted"
                    >
                        {/* Avatar */}
                        <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <UserIcon className="size-3.5" />
                        </div>

                        <div className="flex flex-col items-start leading-tight">
                            <span className="text-xs font-semibold text-foreground">
                                {user?.nama || 'Pengguna'}
                            </span>
                            <span className="text-[10px] font-medium text-primary">
                                {formatRole(user?.role)}
                            </span>
                        </div>
                    </button>

                    {/* Dropdown Menu */}
                    {showUserMenu && (
                        <div className="absolute right-0 z-50 mt-2 w-48 animate-in rounded-xl border border-border/80 bg-card py-1 shadow-botanical-md duration-150 zoom-in-95 fade-in">
                            <div className="border-b border-border/60 px-3 py-2">
                                <p className="truncate text-xs font-semibold text-foreground">
                                    {user?.nama || 'Pengguna'}
                                </p>
                                <p className="truncate text-[11px] text-muted-foreground">
                                    {user?.email || '-'}
                                </p>
                            </div>
                            <Link
                                href={APP_ROUTES.SETTINGS_PROFILE}
                                onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                            >
                                <UserIcon className="size-3.5 text-muted-foreground" />
                                Profil & Akun
                            </Link>
                            <Link
                                href={APP_ROUTES.SETTINGS_APPEARANCE}
                                onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                            >
                                <Palette className="size-3.5 text-muted-foreground" />
                                Tema & Tampilan
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-medium text-status-danger-foreground hover:bg-status-danger"
                            >
                                <LogOut className="size-3.5" />
                                Keluar (Logout)
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default DashboardHeader;
