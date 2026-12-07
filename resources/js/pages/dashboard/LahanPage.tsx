import { Head, router, usePage } from '@inertiajs/react';
import {
    Trees,
    Tractor,
    Clock,
    Plus,
    Edit2,
    Trash2,
    Search,
    Eye,
    Download,
    Layers,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { LahanDrawer } from '@/components/dashboard/forms/lahan-drawer';
import { LahanCard } from '@/components/dashboard/lahan-card';
import { LahanDetailDrawer } from '@/components/dashboard/lahan-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { kelasBadgeStatusLahan, labelStatusLahan } from '@/constants/statuses';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { penyaringUrlTanpaKontrol } from '@/lib/filter-aktif';
import { formatKecamatan, exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/lahan';
import type { Lahan, Kecamatan, User } from '@/types/dashboard';

interface LahanPageProps {
    lahans: Lahan[];
    stats?: {
        total_lahan?: number;
        total_luas_m2?: number;
        total_luas_produktif?: number;
        total_belum_verifikasi?: number;
        total_idle?: number;
        total_produksi_ton?: number;
    };
    kecamatans: Kecamatan[];
    petanis: User[];
}

export default function LahanPage({
    lahans = [],
    stats,
    kecamatans = [],
    petanis = [],
}: LahanPageProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const canManageLahan =
        authUser?.role === 'super_admin' || authUser?.role === 'admin_pusat';

    const {
        urlId,
        urlTab,
        urlSort,
        urlParams,
        setUrlParams,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
    } = useDashboardParams();

    const tabSah = ['Semua', 'Aktif', 'Belum Verifikasi', 'Inaktif', 'Idle'];
    const rawTab = urlTab ?? 'Semua';
    const activeTab =
        rawTab === 'Verifikasi'
            ? 'Belum Verifikasi'
            : rawTab === 'Nonaktif'
              ? 'Inaktif'
              : tabSah.includes(rawTab)
                ? rawTab
                : 'Semua';

    const setActiveTab = (tab: string) => {
        setUrlParams({
            tab: tab === 'Semua' ? null : tab,
            page: null,
        });
    };

    const sortSah = [
        'nama_asc',
        'nama_desc',
        'luas_desc',
        'luas_asc',
        'kapasitas_desc',
        'produksi_desc',
        'menuju_panen_asc',
        'status_pending',
    ];
    const defaultSort = 'nama_asc';
    const sortBy = urlSort && sortSah.includes(urlSort) ? urlSort : defaultSort;

    const setSortBy = (sort: string) => {
        setUrlParams({
            sort: sort === defaultSort ? null : sort,
            page: null,
        });
    };

    const selectedKecamatanId =
        urlParams.get('kecamatan') || urlParams.get('kecamatan_id') || 'all';

    const setSelectedKecamatanId = (kecId: string) => {
        setUrlParams({
            kecamatan: kecId === 'all' ? null : kecId,
            kecamatan_id: null,
            page: null,
        });
    };

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingLahan, setEditingLahan] = useState<Lahan | null>(null);
    const [previousDetail, setPreviousDetail] = useState<Lahan | null>(null);

    const [detailLahan, setDetailLahan] = useState<Lahan | null>(() => {
        if (!urlId) {
            return null;
        }

        return lahans.find((l) => l.id === urlId) || null;
    });

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = lahans.find((l) => l.id === urlId);

            if (found) {
                setDetailLahan(found);
            }
        }
    }

    const [deletingLahan, setDeletingLahan] = useState<Lahan | null>(null);

    /**
     * Penyaring kecamatan bekerja dari dua nama parameter: `kecamatan` yang
     * ditulis pemilih di baris alat, dan `kecamatan_id` peninggalan tautan lama
     * yang tidak punya kontrol. Chip menutup yang kedua.
     */
    const chipsSaring: PenyaringAktif[] = useMemo(
        () =>
            penyaringUrlTanpaKontrol(
                urlParams,
                ['kecamatan'],
                (kunci, nilai) =>
                    kunci === 'kecamatan_id'
                        ? (() => {
                              const kecamatan = lahans.find(
                                  (l) => l.kecamatan?.id === nilai,
                              )?.kecamatan;

                              return kecamatan
                                  ? formatKecamatan(kecamatan.nama)
                                  : null;
                          })()
                        : null,
            ).map((saring) => ({
                kunci: saring.kunci,
                label: saring.label,
                nilai: saring.nilaiTampil,
                onLepas: () =>
                    setUrlParams({ [saring.kunci]: null, page: null }),
            })),
        [urlParams, lahans, setUrlParams],
    );

    const filteredLahans = useMemo(() => {
        const list = lahans.filter((item) => {
            const status = item.status_lahan || 'aktif';

            if (activeTab === 'Aktif' && status !== 'aktif') {
                return false;
            }

            if (
                (activeTab === 'Belum Verifikasi' ||
                    activeTab === 'Verifikasi') &&
                status !== 'belum_verifikasi'
            ) {
                return false;
            }

            if (
                (activeTab === 'Inaktif' || activeTab === 'Nonaktif') &&
                status !== 'inaktif'
            ) {
                return false;
            }

            if (activeTab === 'Idle' && !item.is_idle) {
                return false;
            }

            if (
                selectedKecamatanId !== 'all' &&
                item.kecamatan_id !== selectedKecamatanId
            ) {
                return false;
            }

            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase();
                const kecName = (item.kecamatan?.nama || '').toLowerCase();
                const farmerName = (item.user?.nama || '').toLowerCase();
                const poktanName = (
                    item.user?.kelompok_tani || ''
                ).toLowerCase();
                const lahanName = (item.nama_lahan || '').toLowerCase();

                return (
                    kecName.includes(query) ||
                    farmerName.includes(query) ||
                    poktanName.includes(query) ||
                    lahanName.includes(query) ||
                    item.id.toLowerCase().includes(query)
                );
            }

            return true;
        });

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_asc':
                sorted.sort((a, b) =>
                    (a.nama_lahan || '').localeCompare(b.nama_lahan || ''),
                );
                break;
            case 'nama_desc':
                sorted.sort((a, b) =>
                    (b.nama_lahan || '').localeCompare(a.nama_lahan || ''),
                );
                break;
            case 'luas_desc':
                sorted.sort(
                    (a, b) =>
                        (Number(b.luas_lahan) || 0) -
                        (Number(a.luas_lahan) || 0),
                );
                break;
            case 'luas_asc':
                sorted.sort(
                    (a, b) =>
                        (Number(a.luas_lahan) || 0) -
                        (Number(b.luas_lahan) || 0),
                );
                break;
            case 'kapasitas_desc':
                sorted.sort(
                    (a, b) =>
                        (Number(b.kapasitas) || 0) - (Number(a.kapasitas) || 0),
                );
                break;
            case 'produksi_desc':
                sorted.sort(
                    (a, b) =>
                        (Number(b.produksi_kg) || 0) -
                        (Number(a.produksi_kg) || 0),
                );
                break;
            case 'menuju_panen_asc':
                sorted.sort(
                    (a, b) =>
                        (a.menuju_panen_sisa_hari ?? 9999) -
                        (b.menuju_panen_sisa_hari ?? 9999),
                );
                break;
            case 'status_pending':
                sorted.sort(
                    (a, b) => (b.pending_count ?? 0) - (a.pending_count ?? 0),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu tab, penyaring, maupun urutan.
        return withFocusRow(lahans, sorted, urlId);
    }, [lahans, activeTab, selectedKecamatanId, searchQuery, sortBy, urlId]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Lahan',
            'Petani Pemilik',
            'Kecamatan',
            'Luas Lahan (m²)',
            'Status Lahan',
        ];
        const rows = filteredLahans.map((item) => [
            item.id,
            item.nama_lahan || 'Lahan Pertanian',
            item.user?.nama || 'Petani Mandiri',
            formatKecamatan(item.kecamatan?.nama),
            `${Number(item.luas_lahan).toLocaleString('id-ID')} m²`,
            labelStatusLahan(item.status_lahan),
        ]);
        exportToCsv('data_lahan', headers, rows);
    };

    const columns: TableColumn<Lahan>[] = [
        {
            key: 'nama',
            label: 'Lahan',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <Trees className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {item.nama_lahan || 'Lahan Pertanian'}
                        </p>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                            {item.created_at ? `Sejak ${item.created_at}` : '-'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'petani',
            label: 'Petani Pemilik',
            width: '22%',
            render: (item) => {
                const farmerName = item.user?.nama || 'Petani Mitra';

                return (
                    <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.PETANI}
                                id={item.user_id}
                                nama={farmerName}
                            >
                                {farmerName}
                            </EntityLink>
                        </p>
                        <span className="block truncate text-[11px] text-muted-foreground">
                            {item.user?.kelompok_tani
                                ? `Poktan ${item.user.kelompok_tani}`
                                : item.user?.email || '-'}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'wilayah',
            label: 'Kecamatan',
            width: '20%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.KECAMATAN}
                            id={item.kecamatan_id}
                            nama={item.kecamatan?.nama}
                        >
                            {formatKecamatan(item.kecamatan?.nama)}
                        </EntityLink>
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.CHAPTER}
                            id={item.kecamatan?.chapter_pasar_id}
                            nama={item.kecamatan?.chapter_pasar?.nama}
                        >
                            {item.kecamatan?.chapter_pasar?.nama
                                ? item.kecamatan.chapter_pasar.nama.startsWith(
                                      'Chapter',
                                  )
                                    ? item.kecamatan.chapter_pasar.nama
                                    : `Chapter ${item.kecamatan.chapter_pasar.nama}`
                                : 'Banyumas'}
                        </EntityLink>
                    </p>
                </div>
            ),
        },
        {
            key: 'luas',
            label: 'Luas Lahan',
            width: '12%',
            render: (item) => (
                <div className="tabular-nums">
                    <span className="font-semibold text-foreground">
                        {Number(item.luas_lahan).toLocaleString('id-ID')} m²
                    </span>
                    <p className="text-[11px] text-muted-foreground">
                        {item.kapasitas
                            ? `Kapasitas: ${Number(item.kapasitas).toLocaleString('id-ID')}`
                            : 'Kapasitas -'}
                    </p>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status Lahan',
            width: '18%',
            render: (item) => {
                const label = labelStatusLahan(item.status_lahan);
                const badgeClass = kelasBadgeStatusLahan(item.status_lahan);

                return (
                    <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${badgeClass}`}
                    >
                        {label}
                    </span>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '100px',
            render: (item) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailLahan(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Lahan"
                        aria-label="Lihat Rincian Lahan"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    {canManageLahan && (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    setPreviousDetail(null);
                                    setEditingLahan(item);
                                    setIsCreateOpen(true);
                                }}
                                style={
                                    highlightEdit
                                        ? {
                                              animation:
                                                  'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                          }
                                        : undefined
                                }
                                className="h-7 w-7 p-0 text-muted-foreground opacity-80 transition-all duration-150 group-hover:opacity-100 hover:bg-muted hover:text-foreground hover:opacity-100"
                                title="Ubah Lahan"
                                aria-label="Ubah Lahan"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeletingLahan(item)}
                                className="h-7 w-7 p-0 text-muted-foreground opacity-80 group-hover:opacity-100 hover:bg-status-danger hover:text-status-danger-foreground hover:opacity-100"
                                title="Hapus Lahan"
                                aria-label="Hapus Lahan"
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </>
                    )}
                </div>
            ),
        },
    ];

    const itemsPerPage = 9;
    const totalItems = filteredLahans.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedLahans = useMemo(
        () => filteredLahans.slice(startIndex, startIndex + itemsPerPage),
        [filteredLahans, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredLahans.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {lahans.length === 0
                            ? 'Belum ada lahan terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedLahans.map((lahan, index) => (
                        <LahanCard
                            key={lahan.id}
                            lahan={lahan}
                            index={startIndex + index}
                            canManageLahan={canManageLahan}
                            highlightEdit={highlightEdit}
                            onViewDetail={(l) => setDetailLahan(l)}
                            onEdit={(l) => {
                                setPreviousDetail(null);
                                setEditingLahan(l);
                                setIsCreateOpen(true);
                            }}
                            onDelete={(l) => setDeletingLahan(l)}
                        />
                    ))
                )}
            </div>

            <DataGridPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                startIndex={startIndex}
                endIndex={endIndex}
                onPageChange={tableParams.onPageChange}
            />
        </div>
    );

    return (
        <DashboardLayout master={{ kecamatans, petanis, lahans }}>
            <Head title="Data Lahan - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Lahan
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar petak lahan pertanian di Kabupaten Banyumas.
                        </p>
                    </div>

                    {canManageLahan && (
                        <Button
                            size="sm"
                            onClick={() => {
                                setEditingLahan(null);
                                setIsCreateOpen(true);
                            }}
                            className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                        >
                            <Plus className="size-3.5" />
                            <span>Tambah Lahan</span>
                        </Button>
                    )}
                </div>

                {/* 2. Bento Grid 4 Kartu Metrik Simetris (Desktop Only) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Petak Lahan"
                        value={stats?.total_lahan ?? lahans.length}
                        unit="Petak"
                        icon={Trees}
                    />
                    <StatCard
                        title="Luas Produktif"
                        value={Number(
                            stats?.total_luas_produktif ??
                                lahans
                                    .filter((l) => l.status_lahan === 'aktif')
                                    .reduce(
                                        (acc, l) =>
                                            acc + (Number(l.luas_lahan) || 0),
                                        0,
                                    ),
                        ).toLocaleString('id-ID')}
                        unit="m²"
                        icon={Tractor}
                    />
                    <StatCard
                        title="Belum Verifikasi"
                        value={
                            stats?.total_belum_verifikasi ??
                            lahans.filter(
                                (l) => l.status_lahan === 'belum_verifikasi',
                            ).length
                        }
                        unit="Petak"
                        icon={Clock}
                        onClick={() => setActiveTab('Belum Verifikasi')}
                    />
                    <StatCard
                        title="Lahan Idle"
                        value={
                            stats?.total_idle ??
                            lahans.filter((l) => l.is_idle).length
                        }
                        unit="Petak"
                        icon={Layers}
                        onClick={() => setActiveTab('Idle')}
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden items-center justify-between gap-2.5 md:flex">
                    <div className="flex min-w-0 items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex h-8.5 w-44 items-center xl:w-52">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lahan..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Status Select */}
                        <SearchableSelect
                            value={activeTab}
                            onChange={setActiveTab}
                            options={[
                                { value: 'Semua', label: 'Semua Status' },
                                { value: 'Aktif', label: 'Aktif' },
                                {
                                    value: 'Belum Verifikasi',
                                    label: 'Belum Verifikasi',
                                },
                                { value: 'Inaktif', label: 'Inaktif' },
                                {
                                    value: 'Idle',
                                    label: 'Idle',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36"
                            placeholder="Semua Status"
                        />

                        {/* Filter Kecamatan Select */}
                        {kecamatans.length > 0 && (
                            <SearchableSelect
                                value={selectedKecamatanId}
                                onChange={setSelectedKecamatanId}
                                options={[
                                    { value: 'all', label: 'Semua Kecamatan' },
                                    ...kecamatans.map((k) => ({
                                        value: k.id,
                                        label: formatKecamatan(k.nama),
                                    })),
                                ]}
                                size="sm"
                                clearable={false}
                                className="w-36 xl:w-40"
                                placeholder="Semua Kecamatan"
                            />
                        )}

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                {
                                    value: 'nama_asc',
                                    label: 'Nama (A–Z)',
                                },
                                {
                                    value: 'nama_desc',
                                    label: 'Nama (Z–A)',
                                },
                                { value: 'luas_desc', label: 'Luas Terbesar' },
                                { value: 'luas_asc', label: 'Luas Terkecil' },
                                {
                                    value: 'produksi_desc',
                                    label: 'Produksi Terbanyak',
                                },
                                {
                                    value: 'menuju_panen_asc',
                                    label: 'Panen Terdekat',
                                },
                                {
                                    value: 'status_pending',
                                    label: 'Prioritas Verifikasi',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 xl:w-40"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExport}
                            className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs font-normal text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40 sm:text-xs"
                        >
                            <Download className="size-3.5 shrink-0 text-muted-foreground" />
                            <span>Ekspor CSV</span>
                        </Button>

                        {/* Dual Mode Toggle */}
                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari lahan..."
                    filters={[
                        {
                            id: 'status',
                            label: 'Status Lahan',
                            value: activeTab,
                            onChange: setActiveTab,
                            options: [
                                { value: 'Semua', label: 'Semua Status' },
                                { value: 'Aktif', label: 'Lahan Aktif' },
                                {
                                    value: 'Belum Verifikasi',
                                    label: 'Belum Verifikasi',
                                },
                                { value: 'Inaktif', label: 'Lahan Inaktif' },
                                {
                                    value: 'Idle',
                                    label: 'Lahan Idle (Tanpa Siklus)',
                                },
                            ],
                        },
                        ...(kecamatans.length > 0
                            ? [
                                  {
                                      id: 'kecamatan',
                                      label: 'Kecamatan',
                                      value: selectedKecamatanId,
                                      onChange: setSelectedKecamatanId,
                                      options: [
                                          {
                                              value: 'all',
                                              label: 'Semua Kecamatan',
                                          },
                                          ...kecamatans.map((k) => ({
                                              value: k.id,
                                              label: formatKecamatan(k.nama),
                                          })),
                                      ],
                                  },
                              ]
                            : []),
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A–Z)' },
                        { value: 'nama_desc', label: 'Nama (Z–A)' },
                        { value: 'luas_desc', label: 'Luas Terbesar' },
                        { value: 'luas_asc', label: 'Luas Terkecil' },
                        {
                            value: 'produksi_desc',
                            label: 'Produksi Terbanyak',
                        },
                        {
                            value: 'menuju_panen_asc',
                            label: 'Panen Terdekat',
                        },
                        {
                            value: 'status_pending',
                            label: 'Prioritas Verifikasi',
                        },
                    ]}
                    onReset={() => {
                        setActiveTab('Semua');
                        setSelectedKecamatanId('all');
                        setSortBy('nama_asc');
                    }}
                />

                <FocusTargetNotice urlId={urlId} sumber={lahans} />

                {/* 4. Main Data Presentation: Table vs Grid on Desktop, Always Grid on Mobile */}
                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredLahans}
                                    hideSearch={true}
                                    itemsPerPage={8}
                                    emptyMessage={
                                        lahans.length === 0
                                            ? 'Belum ada lahan terdaftar.'
                                            : 'Tidak ada data sesuai pencarian.'
                                    }
                                    {...tableParams}
                                />
                            </div>
                            <div className="md:hidden">{renderGridCards()}</div>
                        </>
                    ) : (
                        renderGridCards()
                    )}
                </div>
            </div>

            {/* Modal Drawer Tambah & Edit Lahan */}
            <LahanDrawer
                isOpen={isCreateOpen}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditingLahan(null);
                    setPreviousDetail(null);
                }}
                onBack={
                    previousDetail
                        ? () => {
                              const prev = previousDetail;
                              setIsCreateOpen(false);
                              setEditingLahan(null);
                              setPreviousDetail(null);
                              setDetailLahan(prev);
                          }
                        : undefined
                }
                lahan={editingLahan}
                kecamatans={kecamatans}
                petanis={petanis}
            />

            {/* Modal Popup Konfirmasi Hapus Lahan */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingLahan)}
                onClose={() => setDeletingLahan(null)}
                onConfirm={() => {
                    if (deletingLahan) {
                        router.delete(destroy.url(deletingLahan.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingLahan(null),
                        });
                    }
                }}
                title="Hapus Data Lahan"
                description="Apakah Anda yakin ingin menghapus data petak lahan ini? Seluruh catatan siklus tanam terkait di lahan ini akan ikut terhapus."
                itemName={deletingLahan?.nama_lahan || 'Lahan Pertanian'}
                itemType="data lahan"
            />

            {/* Slide-out Drawer Detail Lahan */}
            <LahanDetailDrawer
                detailLahan={detailLahan}
                canManageLahan={canManageLahan}
                onClose={() => setDetailLahan(null)}
                onEdit={(targetLahan) => {
                    setPreviousDetail(detailLahan);
                    setDetailLahan(null);
                    setEditingLahan(targetLahan);
                    setIsCreateOpen(true);
                }}
                onDelete={(targetLahan) => {
                    setDetailLahan(null);
                    setDeletingLahan(targetLahan);
                }}
            />
        </DashboardLayout>
    );
}
