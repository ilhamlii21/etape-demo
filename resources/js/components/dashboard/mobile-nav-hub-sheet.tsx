import { Link, router, usePage } from '@inertiajs/react';
import {
    Map,
    MapPin,
    Trees,
    Package,
    Sprout,
    Users,
    Shield,
    BarChart2,
    ExternalLink,
    Settings,
    LogOut,
    ChevronRight,
    FolderTree,
    ShoppingBag,
} from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import { formatRole, USER_ROLES } from '@/constants';
import { clearUserDataCache } from '@/lib/pwa';
import { logout } from '@/routes';
import type { User } from '@/types/dashboard';

interface MobileNavHubSheetProps {
    isOpen: boolean;
    onClose: () => void;
    user?: User;
}

interface NavMenuItem {
    title: string;
    description: string;
    url: string;
    icon: React.ComponentType<{ className?: string }>;
    external?: boolean;
}

interface NavGroup {
    id: string;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    items: NavMenuItem[];
}

export function MobileNavHubSheet({
    isOpen,
    onClose,
    user,
}: MobileNavHubSheetProps) {
    const { url } = usePage();
    const role = user?.role;
    const isSuperAdmin = role === USER_ROLES.SUPER_ADMIN;
    const isAdminPusat = role === USER_ROLES.ADMIN_PUSAT;
    const isPetani = role === USER_ROLES.PETANI;

    const canManageWilayah = isSuperAdmin || isAdminPusat;
    const canManageDataProduk = isSuperAdmin || isAdminPusat;
    const canManageAdmin = isSuperAdmin;
    const canPelaporan = !!role && !isPetani;

    const handleLogout = () => {
        onClose();
        void clearUserDataCache().finally(() => {
            router.post(logout.url());
        });
    };

    const groups: NavGroup[] = [];

    // Group 1: Wilayah
    const wilayahItems: NavMenuItem[] = [];

    if (canManageWilayah) {
        wilayahItems.push(
            {
                title: 'Data Chapter Pasar',
                description: 'Daftar chapter pasar dan kecamatan binaan',
                url: '/dashboard/chapter-pasar',
                icon: Map,
            },
            {
                title: 'Data Kecamatan',
                description: 'Daftar kecamatan dan ketersediaan jenis produk',
                url: '/dashboard/kecamatan',
                icon: MapPin,
            },
        );
    }

    if (!isPetani) {
        wilayahItems.push({
            title: 'Data Lahan',
            description: 'Daftar petak lahan pertanian terdaftar',
            url: '/dashboard/lahan',
            icon: Trees,
        });
    }

    if (wilayahItems.length > 0) {
        groups.push({
            id: 'wilayah',
            title: 'Wilayah & Lahan',
            icon: MapPin,
            items: wilayahItems,
        });
    }

    // Group 2: Agrikultur
    const agrikulturItems: NavMenuItem[] = [];

    if (canManageDataProduk) {
        agrikulturItems.push({
            title: 'Data Jenis Produk',
            description: 'Daftar jenis produk dan estimasi panen',
            url: '/dashboard/jenis-produk',
            icon: Package,
        });
        // Turunan klasifikasi 4 tingkat SRS v1.3, satu grup dengan Data Jenis Produk.
        agrikulturItems.push({
            title: 'Data Bidang',
            description: 'Level 1 klasifikasi jenis produk',
            url: '/dashboard/bidang',
            icon: FolderTree,
        });
        agrikulturItems.push({
            title: 'Data Sub Bidang',
            description: 'Level 2 klasifikasi jenis produk',
            url: '/dashboard/sub-bidang',
            icon: FolderTree,
        });
        agrikulturItems.push({
            title: 'Data Kategori Produk',
            description: 'Level 3 klasifikasi jenis produk',
            url: '/dashboard/kategori-produk',
            icon: FolderTree,
        });
    }

    if (!isPetani) {
        agrikulturItems.push({
            title: 'Produk Katalog',
            description: 'Kelola pasokan jenis produk etalase publik',
            url: '/dashboard/produk-katalog',
            icon: Package,
        });
        agrikulturItems.push({
            title: 'Data Pesanan',
            description: 'Kelola riwayat pemesanan produk katalog',
            url: '/dashboard/pesanan',
            icon: ShoppingBag,
        });
    }

    agrikulturItems.push({
        title: 'Data Siklus Tanam',
        description: 'Perkembangan masa tanam dan panen',
        url: '/dashboard/siklus-tanam',
        icon: Sprout,
    });

    if (isPetani) {
        agrikulturItems.push({
            title: 'Data Lahan Saya',
            description: 'Petak lahan pertanian milik Anda',
            url: '/dashboard?tab=lahan',
            icon: Trees,
        });
    }

    groups.push({
        id: 'agrikultur',
        title: 'Jenis Produk & Siklus Tanam',
        icon: Sprout,
        items: agrikulturItems,
    });

    // Group 3: Pengguna (Admin Only)
    if (!isPetani) {
        const penggunaItems: NavMenuItem[] = [];

        if (canManageAdmin) {
            penggunaItems.push({
                title: 'Manajemen Admin',
                description: 'Daftar akun admin pusat dan chapter',
                url: '/dashboard/admin',
                icon: Shield,
            });
        }

        penggunaItems.push({
            title: 'Data Petani Mitra',
            description: 'Daftar akun petani mitra binaan',
            url: '/dashboard/petani',
            icon: Users,
        });
        groups.push({
            id: 'pengguna',
            title: 'Akun Pengguna',
            icon: Users,
            items: penggunaItems,
        });
    }

    // Group 4: Layanan & Sistem
    const layananItems: NavMenuItem[] = [];

    if (canPelaporan) {
        layananItems.push({
            title: 'Pusat Pelaporan',
            description: 'Verifikasi laporan tanam, panen, bibit, & ubah data',
            url: '/dashboard/pelaporan',
            icon: BarChart2,
        });
    }

    layananItems.push({
        title: 'Cek SIGAOKMAS',
        description: 'Informasi harga pasar Banyumas',
        url: '/sigaokmas',
        icon: ExternalLink,
        external: true,
    });
    layananItems.push({
        title: 'Pengaturan Akun',
        description: 'Profil pengguna, keamanan, dan tema',
        url: '/settings',
        icon: Settings,
    });
    groups.push({
        id: 'layanan',
        title: 'Layanan & Sistem',
        icon: Settings,
        items: layananItems,
    });

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title="Menu Navigasi"
            width="w-full md:w-[420px]"
        >
            <div className="flex flex-col gap-4 text-xs">
                {/* User Identity Banner */}
                <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                            {(user?.nama || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-bold text-foreground">
                                {user?.nama || 'Pengguna'}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                                {user?.email}
                            </p>
                        </div>
                    </div>
                    <span className="rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                        {formatRole(role)}
                    </span>
                </div>

                {/* Grouped Navigation Links */}
                {groups.map((group) => {
                    const GroupIcon = group.icon;

                    return (
                        <div
                            key={group.id}
                            className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm"
                        >
                            <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-3.5 py-2">
                                <GroupIcon className="size-3.5 text-primary" />
                                <span className="text-[11px] font-bold text-foreground">
                                    {group.title}
                                </span>
                            </div>

                            <div className="divide-y divide-border/60">
                                {group.items.map((item) => {
                                    const ItemIcon = item.icon;
                                    const isCurrent =
                                        url === item.url ||
                                        (item.url !== '/dashboard' &&
                                            url.startsWith(item.url));

                                    if (item.external) {
                                        return (
                                            <a
                                                key={item.url}
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={onClose}
                                                className="group flex w-full items-center justify-between p-3 text-left transition-colors duration-150 hover:bg-muted/40"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:text-primary">
                                                        <ItemIcon className="size-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-xs font-bold text-foreground group-hover:text-primary">
                                                            {item.title}
                                                        </h3>
                                                        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>
                                                <ExternalLink className="ml-2 size-3.5 shrink-0 text-muted-foreground/60" />
                                            </a>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={item.url}
                                            href={item.url}
                                            onClick={onClose}
                                            className={`group flex w-full items-center justify-between p-3 text-left transition-colors duration-150 hover:bg-muted/40 ${
                                                isCurrent ? 'bg-primary/5' : ''
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div
                                                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                                        isCurrent
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-muted text-muted-foreground group-hover:text-primary'
                                                    }`}
                                                >
                                                    <ItemIcon className="size-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <h3
                                                            className={`truncate text-xs font-bold transition-colors ${
                                                                isCurrent
                                                                    ? 'text-primary'
                                                                    : 'text-foreground group-hover:text-primary'
                                                            }`}
                                                        >
                                                            {item.title}
                                                        </h3>
                                                        {isCurrent && (
                                                            <span className="size-1.5 rounded-full bg-primary" />
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <ChevronRight className="ml-2 size-4 shrink-0 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {/* Logout Button */}
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-status-danger-border/40 bg-card p-3 text-xs font-bold text-status-danger-foreground transition-colors hover:bg-status-danger/10"
                >
                    <LogOut className="size-4" />
                    <span>Keluar dari Akun</span>
                </button>
            </div>
        </SlideOverDrawer>
    );
}

export default MobileNavHubSheet;
