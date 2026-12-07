import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Map,
    Sprout,
    Users,
    BarChart2,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    UserCheck,
    Settings,
    Wheat,
    TreeDeciduous,
} from 'lucide-react';
import React, { useState } from 'react';
import { BrandLeafLogo } from '@/components/dashboard/brand-leaf-logo';
import { APP_ROUTES, USER_ROLES } from '@/constants';
import type { User } from '@/types/dashboard';

/**
 * Turunan taksonomi di bawah Data Jenis Produk. Label wajib sama dengan h1 tiap
 * halaman (bab 8 DESIGN.md: Navigasi Sidebar == Header Halaman).
 */
const KLASIFIKASI_LINKS = [
    { label: 'Data Bidang', url: APP_ROUTES.DASHBOARD_BIDANG },
    { label: 'Data Sub Bidang', url: APP_ROUTES.DASHBOARD_SUB_BIDANG },
    {
        label: 'Data Kategori Produk',
        url: APP_ROUTES.DASHBOARD_KATEGORI_PRODUK,
    },
];

interface DashboardSidebarProps {
    user?: User;
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
    const { url } = usePage();

    // State accordion submenu
    const [openWilayah, setOpenWilayah] = useState(true);
    const [openAgrikultur, setOpenAgrikultur] = useState(true);
    const [openPengguna, setOpenPengguna] = useState(true);

    const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;
    const isAdminPusat = user?.role === USER_ROLES.ADMIN_PUSAT;
    const isAdminChapter = user?.role === USER_ROLES.ADMIN_CHAPTER;
    const isPetani = user?.role === USER_ROLES.PETANI;
    const canManageWilayah = isSuperAdmin || isAdminPusat || isAdminChapter;
    const canManageChapterKecamatan = isSuperAdmin || isAdminPusat;
    const canManageDataProduk = isSuperAdmin || isAdminPusat;

    const isActive = (path: string, exact = false) => {
        if (exact) {
            return url === path;
        }

        return url.startsWith(path);
    };

    return (
        <aside className="sticky top-0 z-30 hidden h-screen w-60 shrink-0 flex-col justify-between border-r border-border/80 bg-card select-none lg:flex">
            <div className="flex flex-col px-4 pt-5 pb-4">
                {/* 1. Header Brand Logo */}
                <div className="mb-5 flex items-center justify-between px-1">
                    <Link
                        href={APP_ROUTES.DASHBOARD}
                        className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
                    >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <BrandLeafLogo className="h-6 w-auto" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-tight text-foreground">
                                ETAPE Banyumas
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                Enterprise AgTech
                            </span>
                        </div>
                    </Link>
                </div>

                {/* 2. Menu Navigation Links */}
                <nav className="flex max-h-[calc(100vh-160px)] flex-col gap-1 overflow-y-auto pr-0.5">
                    {/* Link: Ringkasan */}
                    <Link
                        href={APP_ROUTES.DASHBOARD}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            url === APP_ROUTES.DASHBOARD
                                ? 'bg-primary/10 text-primary'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                    >
                        <LayoutGrid className="size-4 shrink-0" />
                        <span>Ringkasan</span>
                    </Link>

                    {/* Menu Khusus Petani */}
                    {isPetani ? (
                        <>
                            <Link
                                href={APP_ROUTES.DASHBOARD_SIKLUS_TANAM}
                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isActive(APP_ROUTES.DASHBOARD_SIKLUS_TANAM)
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <Sprout className="size-4 shrink-0" />
                                <span>Data Siklus Tanam</span>
                            </Link>

                            <Link
                                href={APP_ROUTES.DASHBOARD_BIBIT_POHON}
                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isActive(APP_ROUTES.DASHBOARD_BIBIT_POHON)
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <TreeDeciduous className="size-4 shrink-0" />
                                <span>Data Bibit Pohon</span>
                            </Link>

                            <Link
                                href={APP_ROUTES.DASHBOARD_HASIL_PANEN}
                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isActive(APP_ROUTES.DASHBOARD_HASIL_PANEN)
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <Wheat className="size-4 shrink-0" />
                                <span>Data Hasil Panen</span>
                            </Link>

                            <Link
                                href={APP_ROUTES.SETTINGS_PROFILE}
                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isActive(APP_ROUTES.SETTINGS_PROFILE)
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <UserCheck className="size-4 shrink-0" />
                                <span>Profil Petani</span>
                            </Link>
                        </>
                    ) : (
                        <>
                            {/* Section 1: Manajemen Wilayah (Admin) */}
                            {canManageWilayah && (
                                <div className="flex flex-col gap-0.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenWilayah(!openWilayah)
                                        }
                                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Map className="size-4 shrink-0" />
                                            <span>Wilayah</span>
                                        </div>
                                        {openWilayah ? (
                                            <ChevronUp className="size-3.5 shrink-0 opacity-60" />
                                        ) : (
                                            <ChevronDown className="size-3.5 shrink-0 opacity-60" />
                                        )}
                                    </button>

                                    {openWilayah && (
                                        <div className="my-0.5 ml-4 flex flex-col gap-0.5 border-l border-border/80 pl-3">
                                            {canManageChapterKecamatan && (
                                                <>
                                                    <Link
                                                        href={
                                                            APP_ROUTES.DASHBOARD_CHAPTER_PASAR
                                                        }
                                                        className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                            isActive(
                                                                APP_ROUTES.DASHBOARD_CHAPTER_PASAR,
                                                            )
                                                                ? 'font-bold text-primary'
                                                                : 'text-muted-foreground hover:text-foreground'
                                                        }`}
                                                    >
                                                        Data Chapter Pasar
                                                    </Link>
                                                    <Link
                                                        href={
                                                            APP_ROUTES.DASHBOARD_KECAMATAN
                                                        }
                                                        className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                            isActive(
                                                                APP_ROUTES.DASHBOARD_KECAMATAN,
                                                            )
                                                                ? 'font-bold text-primary'
                                                                : 'text-muted-foreground hover:text-foreground'
                                                        }`}
                                                    >
                                                        Data Kecamatan
                                                    </Link>
                                                </>
                                            )}
                                            <Link
                                                href={
                                                    APP_ROUTES.DASHBOARD_LAHAN
                                                }
                                                className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                    isActive(
                                                        APP_ROUTES.DASHBOARD_LAHAN,
                                                    )
                                                        ? 'font-bold text-primary'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                            >
                                                Data Lahan
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Section 2: Manajemen Agrikultur (Admin) */}
                            <div className="flex flex-col gap-0.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenAgrikultur(!openAgrikultur)
                                    }
                                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Sprout className="size-4 shrink-0" />
                                        <span>Agrikultur</span>
                                    </div>
                                    {openAgrikultur ? (
                                        <ChevronUp className="size-3.5 shrink-0 opacity-60" />
                                    ) : (
                                        <ChevronDown className="size-3.5 shrink-0 opacity-60" />
                                    )}
                                </button>

                                {openAgrikultur && (
                                    <div className="my-0.5 ml-4 flex flex-col gap-0.5 border-l border-border/80 pl-3">
                                        {canManageDataProduk && (
                                            <>
                                                <Link
                                                    href={
                                                        APP_ROUTES.DASHBOARD_JENIS_PRODUK
                                                    }
                                                    className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                        isActive(
                                                            APP_ROUTES.DASHBOARD_JENIS_PRODUK,
                                                        )
                                                            ? 'font-bold text-primary'
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    Data Jenis Produk
                                                </Link>

                                                {/* Turunan klasifikasi 4 tingkat
                                                    SRS v1.3, indentasi satu
                                                    tingkat di bawah Data
                                                    Jenis Produk. */}
                                                <div className="ml-3 flex flex-col gap-0.5 border-l border-border/60 pl-2.5">
                                                    {KLASIFIKASI_LINKS.map(
                                                        (item) => (
                                                            <Link
                                                                key={item.url}
                                                                href={item.url}
                                                                className={`rounded-md px-2 py-1 text-[11px] transition-colors ${
                                                                    isActive(
                                                                        item.url,
                                                                    )
                                                                        ? 'font-bold text-primary'
                                                                        : 'text-muted-foreground hover:text-foreground'
                                                                }`}
                                                            >
                                                                {item.label}
                                                            </Link>
                                                        ),
                                                    )}
                                                </div>
                                            </>
                                        )}
                                        <Link
                                            href={
                                                APP_ROUTES.DASHBOARD_PRODUK_KATALOG
                                            }
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_PRODUK_KATALOG,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Produk Katalog
                                        </Link>
                                        <Link
                                            href={APP_ROUTES.DASHBOARD_PESANAN}
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_PESANAN,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Data Pesanan
                                        </Link>
                                        <Link
                                            href={
                                                APP_ROUTES.DASHBOARD_SIKLUS_TANAM
                                            }
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_SIKLUS_TANAM,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Data Siklus Tanam
                                        </Link>
                                        <Link
                                            href={
                                                APP_ROUTES.DASHBOARD_BIBIT_POHON
                                            }
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_BIBIT_POHON,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Data Bibit Pohon
                                        </Link>
                                        <Link
                                            href={
                                                APP_ROUTES.DASHBOARD_HASIL_PANEN
                                            }
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_HASIL_PANEN,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Data Hasil Panen
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Section 3: Manajemen Pengguna (Admin) */}
                            <div className="flex flex-col gap-0.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenPengguna(!openPengguna)
                                    }
                                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Users className="size-4 shrink-0" />
                                        <span>Pengguna</span>
                                    </div>
                                    {openPengguna ? (
                                        <ChevronUp className="size-3.5 shrink-0 opacity-60" />
                                    ) : (
                                        <ChevronDown className="size-3.5 shrink-0 opacity-60" />
                                    )}
                                </button>

                                {openPengguna && (
                                    <div className="my-0.5 ml-4 flex flex-col gap-0.5 border-l border-border/80 pl-3">
                                        {isSuperAdmin && (
                                            <Link
                                                href={
                                                    APP_ROUTES.DASHBOARD_ADMIN
                                                }
                                                className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                    isActive(
                                                        APP_ROUTES.DASHBOARD_ADMIN,
                                                    )
                                                        ? 'font-bold text-primary'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                            >
                                                Manajemen Admin
                                            </Link>
                                        )}
                                        <Link
                                            href={APP_ROUTES.DASHBOARD_PETANI}
                                            className={`rounded-md px-2 py-1 text-xs transition-colors ${
                                                isActive(
                                                    APP_ROUTES.DASHBOARD_PETANI,
                                                )
                                                    ? 'font-bold text-primary'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Data Petani Mitra
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Link: Pusat Pelaporan (Admin) */}
                            <Link
                                href={APP_ROUTES.DASHBOARD_PELAPORAN}
                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isActive(APP_ROUTES.DASHBOARD_PELAPORAN)
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <BarChart2 className="size-4 shrink-0" />
                                <span>Pusat Pelaporan</span>
                            </Link>
                        </>
                    )}

                    {/* Link: Cek Harga SIGAOKMAS (Semua Role) */}
                    <a
                        href={APP_ROUTES.SIGAOKMAS}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                    >
                        <ExternalLink className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                        <span>Cek SIGAOKMAS</span>
                    </a>

                    <div className="my-1.5 h-px bg-border/60" />

                    {/* Link: Pengaturan Akun (Semua Role) */}
                    <Link
                        href={APP_ROUTES.SETTINGS_PROFILE}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            isActive(APP_ROUTES.SETTINGS)
                                ? 'bg-primary/10 font-bold text-primary'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                    >
                        <Settings className="size-4 shrink-0" />
                        <span>Pengaturan Akun</span>
                    </Link>
                </nav>
            </div>
        </aside>
    );
}

export default DashboardSidebar;
