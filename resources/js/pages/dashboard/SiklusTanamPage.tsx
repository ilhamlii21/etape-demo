import { Head, router, usePage } from '@inertiajs/react';
import {
    Sprout,
    Plus,
    Edit2,
    Trash2,
    Calendar,
    CalendarPlus,
    Search,
    Download,
    Eye,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { LaporanTanamDrawer } from '@/components/dashboard/forms/laporan-tanam-drawer';
import { SiklusTanamDrawer } from '@/components/dashboard/forms/siklus-tanam-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { SiklusTanamCard } from '@/components/dashboard/siklus-tanam-card';
import { SiklusTanamDetailDrawer } from '@/components/dashboard/siklus-tanam-detail-drawer';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { STATUS_STOK } from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import {
    formatKecamatan,
    cleanKecamatan,
    exportToCsv,
    getProgressColorTokens,
    withFocusRow,
} from '@/lib/utils';
import { destroy } from '@/routes/siklus-tanam';
import type { Produk, Lahan, JenisProduk, User } from '@/types/dashboard';

interface SiklusTanamPageProps {
    produk: Produk[];
    lahans: Lahan[];
    jenisProduks: JenisProduk[];
    stats?: {
        total_siklus: number;
        siap_panen: number;
        fase_tanam: number;
        total_populasi: number;
    };
}

/** Nilai tab status Tanaman (kamus bab 16). */
const TAB_TANAMAN = ['Semua', STATUS_STOK.TERSEDIA, STATUS_STOK.MENUNGGU_PANEN];

const SORT_TANAMAN = [
    { value: 'tanggal_desc', label: 'Tanam Terbaru' },
    { value: 'tanggal_asc', label: 'Tanam Terlama' },
    { value: 'nama_asc', label: 'Jenis Produk (A-Z)' },
    { value: 'populasi_desc', label: 'Populasi Terbanyak' },
    { value: 'progres_desc', label: 'Progres Tertinggi' },
];

const DEFAULT_SORT_TANAMAN = 'tanggal_desc';

export default function SiklusTanamPage({
    produk = [],
    lahans,
    jenisProduks,
    stats,
}: SiklusTanamPageProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const isPetani = authUser?.role === 'petani';

    const {
        urlId,
        urlTab,
        urlSort,
        setUrlParams,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
    } = useDashboardParams();

    const activeTab = urlTab && TAB_TANAMAN.includes(urlTab) ? urlTab : 'Semua';
    const setActiveTab = (tab: string) => {
        setUrlParams({ tab: tab === 'Semua' ? null : tab });
    };

    const sortSah = SORT_TANAMAN.map((o) => o.value);
    const sortBy =
        urlSort && sortSah.includes(urlSort) ? urlSort : DEFAULT_SORT_TANAMAN;
    const setSortBy = (sort: string) =>
        setUrlParams({ sort: sort === DEFAULT_SORT_TANAMAN ? null : sort });

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingProduk, setEditingProduk] = useState<Produk | null>(null);
    const [previousDetail, setPreviousDetail] = useState<Produk | null>(null);
    const [deletingProduk, setDeletingProduk] = useState<Produk | null>(null);
    const [detailProduk, setDetailProduk] = useState<Produk | null>(() => {
        if (!urlId) {
            return null;
        }

        return produk.find((p) => p.id === urlId) || null;
    });

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = produk.find((p) => p.id === urlId);

            if (found) {
                setDetailProduk(found);
            }
        }
    }

    const [isLaporanTanamOpen, setIsLaporanTanamOpen] = useState(false);

    // Filter & sort data produk penanaman
    const filteredProduk = useMemo(() => {
        const list = produk.filter((item) => {
            if (activeTab === STATUS_STOK.TERSEDIA) {
                if (
                    (item.progress_tanam ?? 0) < 100 &&
                    item.status_stok !== STATUS_STOK.TERSEDIA
                ) {
                    return false;
                }
            } else if (activeTab === STATUS_STOK.MENUNGGU_PANEN) {
                if (
                    (item.progress_tanam ?? 0) >= 100 ||
                    item.status_stok === STATUS_STOK.TERSEDIA
                ) {
                    return false;
                }
            }

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const namaJenisMatch = item.nama_jenis
                    ?.toLowerCase()
                    .includes(q);
                const namaLahanMatch = item.lahan?.nama_lahan
                    ?.toLowerCase()
                    .includes(q);
                const petaniMatch = item.lahan?.user?.nama
                    ?.toLowerCase()
                    .includes(q);
                const kecMatch = item.lahan?.kecamatan?.nama
                    ?.toLowerCase()
                    .includes(q);

                if (
                    !namaJenisMatch &&
                    !namaLahanMatch &&
                    !petaniMatch &&
                    !kecMatch
                ) {
                    return false;
                }
            }

            return true;
        });

        const sorted = [...list];

        switch (sortBy) {
            case 'tanggal_asc':
                sorted.sort((a, b) =>
                    (a.tanggal_tanam || '').localeCompare(
                        b.tanggal_tanam || '',
                    ),
                );
                break;
            case 'tanggal_desc':
                sorted.sort((a, b) =>
                    (b.tanggal_tanam || '').localeCompare(
                        a.tanggal_tanam || '',
                    ),
                );
                break;
            case 'nama_asc':
                sorted.sort((a, b) =>
                    (a.nama_jenis || '').localeCompare(b.nama_jenis || ''),
                );
                break;
            case 'populasi_desc':
                sorted.sort(
                    (a, b) =>
                        (Number(b.populasi) || 0) - (Number(a.populasi) || 0),
                );
                break;
            case 'progres_desc':
                sorted.sort(
                    (a, b) =>
                        (Number(b.progress_tanam) || 0) -
                        (Number(a.progress_tanam) || 0),
                );
                break;
        }

        return withFocusRow(produk, sorted, urlId);
    }, [produk, activeTab, searchQuery, sortBy, urlId]);

    const handleExportTanaman = () => {
        const headers = [
            'ID',
            'Jenis Produk',
            'Pola Panen',
            'Petani Mitra',
            'Lahan Garapan',
            'Kecamatan',
            'Tanggal Tanam',
            'HST',
            'Populasi',
            'Progress',
            'Status Stok',
            'Estimasi Panen',
        ];

        const rows = filteredProduk.map((item) => [
            item.id,
            item.nama_jenis,
            item.pola_panen || 'Sekali Panen',
            item.lahan?.user?.nama || '-',
            item.lahan?.nama_lahan || '-',
            cleanKecamatan(item.lahan?.kecamatan?.nama),
            item.tanggal_tanam,
            item.umur_hst || '-',
            item.populasi,
            `${item.progress_tanam}%`,
            item.status_stok || 'Menunggu Panen',
            item.estimasi_panen || '-',
        ]);

        exportToCsv('siklus_tanam', headers, rows);
    };

    const columns: TableColumn<Produk>[] = [
        {
            key: 'nama_jenis',
            label: 'Jenis Produk',
            width: '28%',
            render: (item) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/50 text-primary">
                        <Sprout className="size-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {item.nama_jenis}
                        </p>
                        <span className="text-[11px] text-muted-foreground">
                            {item.pola_panen || 'Sekali Panen'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'petani',
            label: 'Petani Pemilik',
            width: '18%',
            render: (item) => {
                const farmerName = item.lahan?.user?.nama || 'Petani Mandiri';
                const poktan = item.lahan?.user?.kelompok_tani
                    ? `Poktan ${item.lahan.user.kelompok_tani}`
                    : '';

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            {item.lahan?.user_id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={item.lahan.user_id}
                                    nama={farmerName}
                                >
                                    {farmerName}
                                </EntityLink>
                            ) : (
                                farmerName
                            )}
                        </p>
                        {poktan && (
                            <span className="block truncate text-[11px] text-muted-foreground">
                                {poktan}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'lahan',
            label: 'Lahan Garapan',
            width: '18%',
            render: (item) => {
                const namaLahan = item.lahan?.nama_lahan || 'Lahan Pertanian';
                const namaKec = cleanKecamatan(item.lahan?.kecamatan?.nama);

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            {item.lahan_id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.LAHAN}
                                    id={item.lahan_id}
                                    nama={namaLahan}
                                >
                                    {namaLahan}
                                </EntityLink>
                            ) : (
                                namaLahan
                            )}
                        </p>
                        <span className="block truncate text-[11px] text-muted-foreground">
                            {namaKec || 'Banyumas'}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'tanggal_tanam',
            label: 'Tanggal Tanam',
            width: '12%',
            align: 'right',
            render: (item) => (
                <div className="flex flex-col items-end gap-0.5">
                    <span className="text-foreground tabular-nums">
                        {item.tanggal_tanam}
                    </span>
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                        {item.umur_hst || '-'}
                    </span>
                </div>
            ),
        },
        {
            key: 'progress_tanam',
            label: 'Progress Tanam',
            width: '14%',
            render: (item) => {
                const colorTokens = getProgressColorTokens(
                    item.progress_tanam ?? 0,
                    item.estimasi_panen,
                );

                return (
                    <div className="flex w-full flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                            <span
                                className="font-semibold"
                                style={colorTokens.textStyle}
                            >
                                {item.progress_tanam ?? 0}%
                            </span>
                            <span className="text-muted-foreground">
                                {item.estimasi_panen_compact || '-'}
                            </span>
                        </div>
                        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
                            <div
                                className="progress-bar-continuous h-full w-full rounded-full transition-all duration-300"
                                style={{
                                    clipPath: `inset(0 calc(100% - ${Math.min(100, Math.max(0, item.progress_tanam ?? 0))}%) 0 0 round 9999px)`,
                                }}
                            />
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'status_stok',
            label: 'Status',
            width: '10%',
            align: 'center',
            render: (item) => (
                <Badge
                    variant={
                        item.status_stok === STATUS_STOK.TERSEDIA
                            ? 'success'
                            : 'default'
                    }
                    className="shrink-0"
                >
                    {item.status_stok || 'Menunggu Panen'}
                </Badge>
            ),
        },
        {
            key: 'aksi',
            label: 'Aksi',
            width: '8%',
            align: 'right',
            render: (item, index) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailProduk(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Siklus Tanam"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    {!isPetani && (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingProduk(item)}
                                style={
                                    highlightEdit
                                        ? {
                                              animation:
                                                  'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                              animationDelay: `${Math.min(index * 65, 650)}ms`,
                                          }
                                        : undefined
                                }
                                className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                                title="Ubah Siklus Tanam"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeletingProduk(item)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                title="Hapus Siklus Tanam"
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </>
                    )}
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProduk.map((item, index) => (
                <SiklusTanamCard
                    key={item.id}
                    item={item}
                    index={index}
                    isPetani={isPetani}
                    highlightEdit={highlightEdit}
                    onViewDetail={(p) => setDetailProduk(p)}
                    onEdit={(p) => setEditingProduk(p)}
                    onDelete={(p) => setDeletingProduk(p)}
                />
            ))}
            {filteredProduk.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-border/80 py-12 text-center text-xs text-muted-foreground">
                    Tidak ada siklus tanam yang sesuai penyaring.
                </div>
            )}
        </div>
    );

    return (
        <DashboardLayout master={{ jenisProduks, lahans }}>
            <Head title="Data Siklus Tanam - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Siklus Tanam
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Pemantauan jadwal penanaman, umur HST, dan estimasi
                            waktu panen tanaman pangan dan hortikultura.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isPetani ? (
                            <Button
                                size="sm"
                                onClick={() => setIsLaporanTanamOpen(true)}
                                className="hidden shrink-0 gap-1.5 md:inline-flex"
                            >
                                <CalendarPlus className="size-3.5" />
                                <span>Catat Perkembangan Tanam</span>
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                onClick={() => setIsCreateOpen(true)}
                                className="hidden shrink-0 gap-1.5 md:inline-flex"
                            >
                                <Plus className="size-3.5" />
                                <span>Tambah Siklus Tanam</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Focus Target Notice */}
                <FocusTargetNotice urlId={urlId} sumber={produk} />

                {/* 2. 4 Bento StatCards Simetris */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Siklus Berjalan"
                        value={stats?.total_siklus ?? produk.length}
                        unit="Penanaman"
                        icon={Sprout}
                    />
                    <StatCard
                        title="Siap Panen"
                        value={
                            stats?.siap_panen ??
                            produk.filter(
                                (p) =>
                                    (p.progress_tanam ?? 0) >= 100 ||
                                    p.status_stok === STATUS_STOK.TERSEDIA,
                            ).length
                        }
                        unit="Penanaman"
                        icon={Calendar}
                        onClick={() => setActiveTab(STATUS_STOK.TERSEDIA)}
                    />
                    <StatCard
                        title="Fase Tanam"
                        value={
                            stats?.fase_tanam ??
                            produk.filter(
                                (p) =>
                                    (p.progress_tanam ?? 0) < 100 &&
                                    p.status_stok !== STATUS_STOK.TERSEDIA,
                            ).length
                        }
                        unit="Penanaman"
                        icon={CalendarPlus}
                        onClick={() => setActiveTab(STATUS_STOK.MENUNGGU_PANEN)}
                    />
                    <StatCard
                        title="Total Populasi"
                        value={(
                            stats?.total_populasi ??
                            produk.reduce(
                                (acc, p) => acc + (p.populasi || 0),
                                0,
                            )
                        ).toLocaleString('id-ID')}
                        unit="Batang / Rumpun"
                        icon={Sprout}
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex h-8.5 w-48 items-center xl:w-56">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari jenis produk atau lahan..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Status Filter Dropdown */}
                        <SearchableSelect
                            value={activeTab}
                            onChange={setActiveTab}
                            options={[
                                { value: 'Semua', label: 'Semua Status' },
                                {
                                    value: STATUS_STOK.TERSEDIA,
                                    label: 'Tersedia',
                                },
                                {
                                    value: STATUS_STOK.MENUNGGU_PANEN,
                                    label: 'Menunggu Panen',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Status"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={SORT_TANAMAN}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportTanaman}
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

                {/* Mobile Filter Fab */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari jenis produk atau lahan..."
                    filters={[
                        {
                            id: 'status',
                            label: 'Status Siklus Tanam',
                            value: activeTab,
                            onChange: setActiveTab,
                            options: [
                                { value: 'Semua', label: 'Semua Status' },
                                {
                                    value: STATUS_STOK.TERSEDIA,
                                    label: 'Tersedia (Siap Panen)',
                                },
                                {
                                    value: STATUS_STOK.MENUNGGU_PANEN,
                                    label: 'Menunggu Panen',
                                },
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={SORT_TANAMAN}
                    onReset={() => {
                        setActiveTab('Semua');
                        setSortBy(DEFAULT_SORT_TANAMAN);
                    }}
                />

                {/* Konten Utama */}
                {viewMode === 'table' ? (
                    <DataTable
                        columns={columns}
                        data={filteredProduk}
                        hideSearch={true}
                        itemsPerPage={10}
                        emptyMessage="Belum ada siklus tanam terdaftar."
                        {...tableParams}
                    />
                ) : (
                    renderGridCards()
                )}
            </div>

            {/* Drawers */}
            <SiklusTanamDetailDrawer
                detailProduk={detailProduk}
                isPetani={isPetani}
                onClose={() => setDetailProduk(null)}
                onEdit={(target) => {
                    setPreviousDetail(target);
                    setDetailProduk(null);
                    setEditingProduk(target);
                }}
                onDelete={(target) => {
                    setDetailProduk(null);
                    setDeletingProduk(target);
                }}
            />

            {!isPetani && (
                <SiklusTanamDrawer
                    isOpen={isCreateOpen || Boolean(editingProduk)}
                    onClose={() => {
                        setIsCreateOpen(false);
                        setEditingProduk(null);
                        setPreviousDetail(null);
                    }}
                    onBack={
                        previousDetail
                            ? () => {
                                  const prev = previousDetail;
                                  setEditingProduk(null);
                                  setPreviousDetail(null);
                                  setDetailProduk(prev);
                              }
                            : undefined
                    }
                    produk={editingProduk}
                    jenisProduks={jenisProduks}
                    lahans={lahans}
                />
            )}

            {isPetani && (
                <LaporanTanamDrawer
                    isOpen={isLaporanTanamOpen}
                    onClose={() => setIsLaporanTanamOpen(false)}
                    penanamans={produk}
                    lahans={lahans}
                    selectedPenanamanId=""
                />
            )}

            {!isPetani && (
                <DeleteConfirmationModal
                    isOpen={Boolean(deletingProduk)}
                    onClose={() => setDeletingProduk(null)}
                    onConfirm={() => {
                        if (deletingProduk) {
                            router.delete(destroy.url(deletingProduk.id), {
                                preserveScroll: true,
                                onSuccess: () => setDeletingProduk(null),
                            });
                        }
                    }}
                    title="Hapus Siklus Tanam"
                    itemName={
                        deletingProduk
                            ? `${deletingProduk.nama_jenis} (${deletingProduk.lahan?.nama_lahan || formatKecamatan(deletingProduk.lahan?.kecamatan?.nama) || '-'})`
                            : ''
                    }
                    itemType="siklus tanam"
                />
            )}
        </DashboardLayout>
    );
}
