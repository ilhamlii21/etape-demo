import { Head, router, usePage } from '@inertiajs/react';
import {
    Wheat,
    Plus,
    Download,
    Search,
    Sprout,
    Eye,
    RotateCcw,
    TrendingUp,
    ShieldCheck,
} from 'lucide-react';
import React, { useState, useTransition } from 'react';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { HasilPanenManualDrawer } from '@/components/dashboard/forms/hasil-panen-manual-drawer';
import { HasilPanenCard } from '@/components/dashboard/hasil-panen-card';
import { HasilPanenDetailDrawer } from '@/components/dashboard/hasil-panen-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { USER_ROLES } from '@/constants/roles';
import { APP_ROUTES } from '@/constants/routes';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { cleanKecamatan } from '@/lib/utils';
import type {
    HasilPanenItem,
    HasilPanenPageProps,
    User as DashboardUser,
} from '@/types/dashboard';

const STATUS_OPTIONS_PANEN = [
    { value: 'semua', label: 'Semua Status' },
    { value: 'disetujui', label: 'Disetujui' },
    { value: 'diajukan', label: 'Diajukan' },
    { value: 'ditolak', label: 'Ditolak' },
];

const SUMBER_OPTIONS_PANEN = [
    { value: 'semua', label: 'Semua Sumber' },
    { value: 'petani', label: 'Laporan Petani' },
    { value: 'admin', label: 'Input Manual Admin' },
];

const SORT_OPTIONS_PANEN = [
    { value: 'tanggal_laporan-desc', label: 'Tanggal Panen Terbaru' },
    { value: 'tanggal_laporan-asc', label: 'Tanggal Panen Terlama' },
    { value: 'jumlah_panen-desc', label: 'Jumlah Panen Terbanyak' },
    { value: 'jumlah_panen-asc', label: 'Jumlah Panen Terkecil' },
];

export default function HasilPanenPage({
    hasilPanen,
    stats,
    filters = {},
    chapters = [],
    kecamatans = [],
    jenisProduks = [],
    petanis = [],
}: HasilPanenPageProps) {
    const pageProps = usePage().props as unknown as {
        auth?: { user?: DashboardUser };
    };
    const user = pageProps.auth?.user;

    const isPetani = user?.role === USER_ROLES.PETANI;
    const canCreateManual = Boolean(
        user?.role &&
        ['super_admin', 'admin_pusat', 'admin_chapter'].includes(user.role),
    );

    const { viewMode, setViewMode, tableParams } = useDashboardParams();

    // Modal state
    const [isManualDrawerOpen, setIsManualDrawerOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<HasilPanenItem | null>(
        null,
    );
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

    // Filter local state
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [, startTransition] = useTransition();

    const applyFilters = (newFilters: Record<string, string | undefined>) => {
        const merged = {
            ...filters,
            ...newFilters,
            page: undefined, // reset to page 1 on filter change
        };

        // Remove undefined / empty values
        const cleanParams: Record<string, string> = {};
        Object.entries(merged).forEach(([key, val]) => {
            if (val !== undefined && val !== '' && val !== 'semua') {
                cleanParams[key] = val;
            }
        });

        startTransition(() => {
            router.get(APP_ROUTES.DASHBOARD_HASIL_PANEN, cleanParams, {
                preserveState: true,
                preserveScroll: true,
            });
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ q: searchQuery.trim() || undefined });
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        startTransition(() => {
            router.get(
                APP_ROUTES.DASHBOARD_HASIL_PANEN,
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                },
            );
        });
    };

    const handlePageChange = (page: number) => {
        const cleanParams: Record<string, string> = {};
        Object.entries(filters).forEach(([key, val]) => {
            if (val !== undefined && val !== '' && val !== 'semua') {
                cleanParams[key] = val;
            }
        });
        cleanParams.page = String(page);

        router.get(APP_ROUTES.DASHBOARD_HASIL_PANEN, cleanParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleExportCsv = () => {
        const cleanParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, val]) => {
            if (
                val !== undefined &&
                val !== '' &&
                val !== 'semua' &&
                key !== 'page'
            ) {
                cleanParams.append(key, String(val));
            }
        });

        const url = `${APP_ROUTES.DASHBOARD_HASIL_PANEN}/export?${cleanParams.toString()}`;
        window.location.href = url;
    };

    const activeStatus = filters.status || 'semua';
    const activeSumber = filters.sumber_pencatatan || 'semua';
    const activeSort = `${filters.sort || 'tanggal_laporan'}-${filters.direction || 'desc'}`;

    const hasActiveFilters = Boolean(
        (filters.status && filters.status !== 'semua') ||
        (filters.sumber_pencatatan && filters.sumber_pencatatan !== 'semua') ||
        filters.chapter_id ||
        filters.kecamatan_id ||
        filters.jenis_id ||
        filters.tanggal_mulai ||
        filters.tanggal_selesai ||
        filters.q,
    );

    const jenisOptions = [
        { value: '', label: 'Semua Jenis Produk' },
        ...jenisProduks.map((j) => ({
            value: j.id,
            label: j.nama_jenis,
        })),
    ];

    const chapterOptions = [
        { value: '', label: 'Semua Chapter' },
        ...chapters.map((c) => ({
            value: c.id,
            label: c.nama,
        })),
    ];

    const kecamatanOptions = [
        { value: '', label: 'Semua Kecamatan' },
        ...kecamatans.map((k) => ({
            value: k.id,
            label: `Kec. ${k.nama}`,
        })),
    ];

    const columnsHasilPanen: TableColumn<HasilPanenItem>[] = [
        {
            key: 'tanggal_laporan',
            label: 'Tanggal Panen',
            width: '14%',
            render: (item) => (
                <span className="font-semibold text-foreground tabular-nums">
                    {item.tanggal_laporan}
                </span>
            ),
        },
        {
            key: 'petani',
            label: 'Petani Mitra',
            width: '18%',
            render: (item) => {
                const farmerName = item.petani?.nama || '-';

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            {item.petani?.id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={item.petani.id}
                                    nama={farmerName}
                                >
                                    {farmerName}
                                </EntityLink>
                            ) : (
                                farmerName
                            )}
                        </p>
                        {item.petani?.kelompok_tani && (
                            <span className="block truncate text-[11px] text-muted-foreground">
                                Poktan {item.petani.kelompok_tani}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'jenis_produk',
            label: 'Jenis Produk',
            width: '18%',
            render: (item) => {
                const namaJenis = item.jenis_produk?.nama_jenis || '-';

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            {item.jenis_produk?.id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.JENIS_PRODUK}
                                    id={item.jenis_produk.id}
                                    nama={namaJenis}
                                >
                                    {namaJenis}
                                </EntityLink>
                            ) : (
                                namaJenis
                            )}
                        </p>
                        {item.jenis_produk?.kategori && (
                            <span className="block truncate text-[11px] text-muted-foreground">
                                {item.jenis_produk.kategori}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'lahan',
            label: 'Lokasi Lahan',
            width: '16%',
            render: (item) => {
                const namaLahan = item.lahan?.nama_lahan || '-';
                const namaKec = cleanKecamatan(item.lahan?.kecamatan);

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            {item.lahan?.id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.LAHAN}
                                    id={item.lahan.id}
                                    nama={namaLahan}
                                >
                                    {namaLahan}
                                </EntityLink>
                            ) : (
                                namaLahan
                            )}
                        </p>
                        {namaKec && (
                            <span className="block truncate text-[11px] text-muted-foreground">
                                Kec. {namaKec}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'jumlah_panen',
            label: 'Jumlah Panen',
            width: '12%',
            align: 'right',
            render: (item) => (
                <span className="font-bold text-foreground tabular-nums">
                    {item.jumlah_panen.toLocaleString('id-ID')} Kg
                </span>
            ),
        },
        {
            key: 'sumber',
            label: 'Sumber',
            width: '10%',
            render: (item) => (
                <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        item.sumber_pencatatan === 'admin'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'bg-muted text-muted-foreground'
                    }`}
                >
                    {item.sumber_pencatatan_label}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            width: '10%',
            align: 'center',
            render: (item) => {
                if (item.status === 'disetujui') {
                    return <Badge variant="success">Disetujui</Badge>;
                }

                if (item.status === 'diajukan') {
                    return <Badge variant="warning">Diajukan</Badge>;
                }

                if (item.status === 'ditolak') {
                    return <Badge variant="destructive">Ditolak</Badge>;
                }

                return null;
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            width: '60px',
            align: 'right',
            render: (item) => (
                <div className="flex items-center justify-end">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setSelectedItem(item);
                            setIsDetailDrawerOpen(true);
                        }}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Hasil Panen"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <Head title="Data Hasil Panen - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Header Halaman */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Hasil Panen
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Monitoring rekam jejak hasil panen, verifikasi
                            laporan, dan agregasi kuantitas produksi.
                        </p>
                    </div>

                    {canCreateManual && (
                        <Button
                            size="sm"
                            onClick={() => setIsManualDrawerOpen(true)}
                            className="hidden shrink-0 gap-1.5 md:inline-flex"
                        >
                            <Plus className="size-3.5" />
                            <span>Tambah Hasil Panen</span>
                        </Button>
                    )}
                </div>

                {/* 2. 4 Bento StatCards Simetris */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Panen Sah"
                        value={
                            stats.total_panen_ton > 0
                                ? stats.total_panen_ton
                                : stats.total_panen_kg
                        }
                        unit={stats.total_panen_ton > 0 ? 'Ton' : 'Kg'}
                        icon={Wheat}
                    />
                    <StatCard
                        title="Total Laporan Masuk"
                        value={stats.total_laporan}
                        unit="Laporan"
                        icon={TrendingUp}
                    />
                    <StatCard
                        title="Rasio Persetujuan"
                        value={
                            stats.rasio_persetujuan !== null
                                ? `${stats.rasio_persetujuan}%`
                                : '-'
                        }
                        icon={ShieldCheck}
                    />
                    <StatCard
                        title="Jenis Produk Unggulan"
                        value={stats.komoditas_terbanyak?.nama ?? '-'}
                        unit={
                            stats.komoditas_terbanyak
                                ? `${(stats.komoditas_terbanyak.total_kg / 1000).toFixed(1)} Ton`
                                : undefined
                        }
                        icon={Sprout}
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <form
                            onSubmit={handleSearchSubmit}
                            className="relative flex h-8.5 w-48 items-center xl:w-56"
                        >
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        applyFilters({
                                            q: searchQuery.trim() || undefined,
                                        });
                                    }
                                }}
                                placeholder="Cari petani, lahan, produk..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </form>

                        {/* Filter Status */}
                        <SearchableSelect
                            value={activeStatus}
                            onChange={(val) => applyFilters({ status: val })}
                            options={STATUS_OPTIONS_PANEN}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Status"
                        />

                        {/* Filter Sumber */}
                        <SearchableSelect
                            value={activeSumber}
                            onChange={(val) =>
                                applyFilters({ sumber_pencatatan: val })
                            }
                            options={SUMBER_OPTIONS_PANEN}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Sumber"
                        />

                        {/* Filter Jenis Produk */}
                        <SearchableSelect
                            value={filters.jenis_id || ''}
                            onChange={(val) =>
                                applyFilters({ jenis_id: val || undefined })
                            }
                            options={jenisOptions}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Semua Jenis Produk"
                        />

                        {/* Filter Chapter (SuperAdmin / AdminPusat) */}
                        {!isPetani &&
                            chapters.length > 0 &&
                            user?.role !== 'admin_chapter' && (
                                <SearchableSelect
                                    value={filters.chapter_id || ''}
                                    onChange={(val) =>
                                        applyFilters({
                                            chapter_id: val || undefined,
                                        })
                                    }
                                    options={chapterOptions}
                                    size="sm"
                                    clearable={false}
                                    className="w-36 sm:w-40"
                                    placeholder="Semua Chapter"
                                />
                            )}

                        {/* Filter Kecamatan */}
                        {!isPetani && kecamatans.length > 0 && (
                            <SearchableSelect
                                value={filters.kecamatan_id || ''}
                                onChange={(val) =>
                                    applyFilters({
                                        kecamatan_id: val || undefined,
                                    })
                                }
                                options={kecamatanOptions}
                                size="sm"
                                clearable={false}
                                className="w-36 sm:w-40"
                                placeholder="Semua Kecamatan"
                            />
                        )}

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={activeSort}
                            onChange={(val) => {
                                const [col, dir] = val.split('-');
                                applyFilters({
                                    sort: col,
                                    direction: dir as 'asc' | 'desc',
                                });
                            }}
                            options={SORT_OPTIONS_PANEN}
                            size="sm"
                            clearable={false}
                            className="w-44 sm:w-48"
                            placeholder="Urutkan..."
                        />

                        {/* Reset Filter Button */}
                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleResetFilters}
                                className="h-8.5 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <RotateCcw className="size-3" />
                                <span>Reset</span>
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportCsv}
                            className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40"
                        >
                            <Download className="size-3.5 shrink-0 text-muted-foreground" />
                            <span>Ekspor CSV</span>
                        </Button>

                        {/* View Mode Toggle */}
                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={(val) => setSearchQuery(val)}
                    searchPlaceholder="Cari petani, lahan, produk..."
                    filters={[
                        {
                            id: 'status',
                            label: 'Status Verifikasi',
                            value: activeStatus,
                            onChange: (val) => applyFilters({ status: val }),
                            options: STATUS_OPTIONS_PANEN,
                        },
                        {
                            id: 'sumber_pencatatan',
                            label: 'Sumber Pencatatan',
                            value: activeSumber,
                            onChange: (val) =>
                                applyFilters({ sumber_pencatatan: val }),
                            options: SUMBER_OPTIONS_PANEN,
                        },
                        {
                            id: 'jenis_id',
                            label: 'Jenis Produk',
                            value: filters.jenis_id || '',
                            onChange: (val) =>
                                applyFilters({ jenis_id: val || undefined }),
                            options: jenisOptions,
                        },
                        ...(!isPetani &&
                        chapters.length > 0 &&
                        user?.role !== 'admin_chapter'
                            ? [
                                  {
                                      id: 'chapter_id',
                                      label: 'Chapter',
                                      value: filters.chapter_id || '',
                                      onChange: (val: string) =>
                                          applyFilters({
                                              chapter_id: val || undefined,
                                          }),
                                      options: chapterOptions,
                                  },
                              ]
                            : []),
                        ...(!isPetani && kecamatans.length > 0
                            ? [
                                  {
                                      id: 'kecamatan_id',
                                      label: 'Kecamatan',
                                      value: filters.kecamatan_id || '',
                                      onChange: (val: string) =>
                                          applyFilters({
                                              kecamatan_id: val || undefined,
                                          }),
                                      options: kecamatanOptions,
                                  },
                              ]
                            : []),
                    ]}
                    sortBy={activeSort}
                    onSortChange={(val) => {
                        const [col, dir] = val.split('-');
                        applyFilters({
                            sort: col,
                            direction: dir as 'asc' | 'desc',
                        });
                    }}
                    sortOptions={SORT_OPTIONS_PANEN}
                    onReset={handleResetFilters}
                />

                {/* Konten Utama: Grid Cards atau Tabel */}
                {viewMode === 'grid' ? (
                    <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {hasilPanen.data.map((item) => (
                            <HasilPanenCard
                                key={item.id}
                                item={item}
                                onViewDetail={(i) => {
                                    setSelectedItem(i);
                                    setIsDetailDrawerOpen(true);
                                }}
                            />
                        ))}
                        {hasilPanen.data.length === 0 && (
                            <div className="col-span-full rounded-xl border border-dashed border-border/80 py-12 text-center text-xs text-muted-foreground">
                                Tidak ada data hasil panen yang sesuai penyaring
                                aktif.
                            </div>
                        )}
                    </div>
                ) : (
                    <DataTable
                        data={hasilPanen.data}
                        columns={columnsHasilPanen}
                        emptyMessage="Tidak ada data hasil panen."
                        hideSearch={true}
                        {...tableParams}
                    />
                )}

                {/* 5. Pagination */}
                {hasilPanen.last_page > 1 && (
                    <DataGridPagination
                        currentPage={hasilPanen.current_page}
                        totalPages={hasilPanen.last_page}
                        totalItems={hasilPanen.total}
                        startIndex={hasilPanen.from ? hasilPanen.from - 1 : 0}
                        endIndex={hasilPanen.to ?? 0}
                        onPageChange={handlePageChange}
                    />
                )}
            </div>

            {/* Drawer Input Manual Admin */}
            {canCreateManual && (
                <HasilPanenManualDrawer
                    isOpen={isManualDrawerOpen}
                    onClose={() => setIsManualDrawerOpen(false)}
                    petanis={petanis}
                />
            )}

            {/* Drawer Detail Hasil Panen */}
            <HasilPanenDetailDrawer
                isOpen={isDetailDrawerOpen}
                onClose={() => {
                    setIsDetailDrawerOpen(false);
                    setSelectedItem(null);
                }}
                item={selectedItem}
            />
        </DashboardLayout>
    );
}
