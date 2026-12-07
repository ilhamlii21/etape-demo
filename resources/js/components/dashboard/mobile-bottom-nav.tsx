import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Sprout, Plus, Menu, Settings } from 'lucide-react';
import React from 'react';
import { APP_ROUTES } from '@/constants';
import type { User as UserType } from '@/types/dashboard';

interface MobileBottomNavProps {
    user?: UserType;
    onOpenQuickAdd: () => void;
    onOpenNavHub: () => void;
}

export function MobileBottomNav({
    onOpenQuickAdd,
    onOpenNavHub,
}: MobileBottomNavProps) {
    const { url } = usePage();

    const isActive = (path: string) => {
        if (path === APP_ROUTES.DASHBOARD) {
            return url === APP_ROUTES.DASHBOARD;
        }

        return url.startsWith(path);
    };

    return (
        <nav
            aria-label="Navigasi Bawah Mobile"
            className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-border/80 bg-card/95 px-2 backdrop-blur-md select-none lg:hidden"
        >
            {/* 1. Ringkasan */}
            <Link
                href={APP_ROUTES.DASHBOARD}
                className={`flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                    isActive(APP_ROUTES.DASHBOARD)
                        ? 'font-bold text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
            >
                <LayoutGrid className="size-4" />
                <span>Ringkasan</span>
            </Link>

            {/* 2. Siklus Tanam */}
            <Link
                href={APP_ROUTES.DASHBOARD_SIKLUS_TANAM}
                className={`flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                    isActive(APP_ROUTES.DASHBOARD_SIKLUS_TANAM)
                        ? 'font-bold text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
            >
                <Sprout className="size-4" />
                <span>Tanam</span>
            </Link>

            {/* 3. Elevated Quick Add (+) */}
            <button
                type="button"
                onClick={onOpenQuickAdd}
                className="flex size-11 -translate-y-2.5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-botanical transition-transform active:scale-95"
                aria-label="Tambah Data Cepat"
            >
                <Plus className="size-5 stroke-[2.5]" />
            </button>

            {/* 4. Menu Navigasi Lengkap (Hub Sheet) */}
            <button
                type="button"
                onClick={onOpenNavHub}
                className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95"
                aria-label="Buka Semua Menu"
            >
                <Menu className="size-4" />
                <span>Menu</span>
            </button>

            {/* 5. Pengaturan Akun */}
            <Link
                href={APP_ROUTES.SETTINGS}
                className={`flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                    isActive(APP_ROUTES.SETTINGS)
                        ? 'font-bold text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
            >
                <Settings className="size-4" />
                <span>Pengaturan</span>
            </Link>
        </nav>
    );
}

export default MobileBottomNav;
