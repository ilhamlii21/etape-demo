import { Head, Link, router } from '@inertiajs/react';
import {
    Download,
    Edit2,
    Eye,
    FolderTree,
    Layers,
    Plus,
    Search,
    Sprout,
    Tags,
    Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { KategoriProdukDrawer } from '@/components/dashboard/forms/kategori-produk-drawer';
import {
    KategoriProdukCard,
    ringkasanKategoriProduk,
} from '@/components/dashboard/kategori-produk-card';
import { KategoriProdukDetailDrawer } from '@/components/dashboard/kategori-produk-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { useDrawerHistory } from '@/hooks/use-drawer-history';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/kategori-produk';
import type { Bidang, KategoriProduk, SubBidang } from '@/types/dashboard';

interface KategoriProdukIndexProps {
    kategoriProduk: KategoriProduk[];
    subBidang: SubBidang[];
    bidangs?: Bidang[];
    stats?: {
        total_kategori: number;
        total_sub_bidang: number;
        total_jenis: number;
        total_siklus_aktif: number;
        total_produk_katalog: number;
        total_tanpa_jenis: number;
    };
}

const SORT_OPTIONS = [
    { value: 'nama_asc', label: 'Nama (A–Z)' },
    { value: 'nama_desc', label: 'Nama (Z–A)' },
    { value: 'sub_bidang_asc', label: 'Sub Bidang (A–Z)' },
    { value: 'sub_bidang_desc', label: 'Sub Bidang (Z–A)' },
    { value: 'jenis_desc', label: 'Jenis Produk Terbanyak' },
    { value: 'jenis_asc', label: 'Jenis Produk Tersedikit' },
    { value: 'siklus_desc', label: 'Siklus Aktif Terbanyak' },
    { value: 'katalog_desc', label: 'Produk Katalog Terbanyak' },
    { value: 'terbaru', label: 'Terbaru' },
];

const DEFAULT_SORT = 'nama_asc';

/**
 * Halaman Kategori Produk — tingkat 3 klasifikasi 4 tingkat SRS v1.3.
 */
export default function KategoriProdukIndex({
    kategoriProduk = [],
    subBidang = [],
    bidangs = [],
    stats,
}: KategoriProdukIndexProps) {
    const {
        urlId,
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

    const sortSah = SORT_OPTIONS.map((o) => o.value);
    const sortBy =
        urlSort && sortSah.includes(urlSort) ? urlSort : DEFAULT_SORT;

    const setSortBy = (sort: string) => {
        setUrlParams({
            sort: sort === DEFAULT_SORT ? null : sort,
            page: null,
        });
    };

    const selectedBidangId =
        urlParams.get('bidang') || urlParams.get('bidang_id') || 'all';
    const selectedSubBidangId =
        urlParams.get('sub_bidang') || urlParams.get('sub_bidang_id') || 'all';

    const masterBidangs = useMemo(() => {
        if (bidangs.length > 0) {
            return bidangs;
        }

        const map = new Map<string, Bidang>();

        [
            ...subBidang.map((s) => s.bidang),
            ...kategoriProduk.map((k) => k.sub_bidang?.bidang),
        ].forEach((item) => {
            if (item && item.id && !map.has(item.id)) {
                map.set(item.id, item);
            }
        });

        return [...map.values()].sort((a, b) =>
            (a.nama_bidang || '').localeCompare(b.nama_bidang || ''),
        );
    }, [bidangs, subBidang, kategoriProduk]);

    const masterSubBidangs = useMemo(() => {
        const map = new Map<string, SubBidang>();

        [...subBidang, ...kategoriProduk.map((k) => k.sub_bidang)].forEach(
            (item) => {
                if (item && item.id && !map.has(item.id)) {
                    map.set(item.id, item);
                }
            },
        );

        return [...map.values()].sort((a, b) =>
            (a.nama_sub_bidang || '').localeCompare(b.nama_sub_bidang || ''),
        );
    }, [subBidang, kategoriProduk]);

    const filteredSubBidangOptions = useMemo(() => {
        if (selectedBidangId === 'all') {
            return masterSubBidangs;
        }

        return masterSubBidangs.filter((s) => s.bidang_id === selectedBidangId);
    }, [masterSubBidangs, selectedBidangId]);

    const setSelectedBidangId = (bidangId: string) => {
        const nextBidang = bidangId === 'all' ? null : bidangId;
        const subMasihCocok =
            nextBidang === null ||
            selectedSubBidangId === 'all' ||
            masterSubBidangs.some(
                (s) =>
                    s.id === selectedSubBidangId && s.bidang_id === nextBidang,
            );

        setUrlParams({
            bidang: nextBidang,
            bidang_id: null,
            page: null,
            ...(subMasihCocok ? {} : { sub_bidang: null, sub_bidang_id: null }),
        });
    };

    const setSelectedSubBidangId = (subId: string) => {
        setUrlParams({
            sub_bidang: subId === 'all' ? null : subId,
            sub_bidang_id: null,
            page: null,
        });
    };

    const [deletingKategori, setDeletingKategori] =
        useState<KategoriProduk | null>(null);

    const {
        detailItem: detailKategori,
        editingItem: editingKategori,
        isCreateOpen,
        openDetail,
        openCreate,
        openEdit,
        handleBackFromForm,
        closeForm,
        closeDetail,
    } = useDrawerHistory<KategoriProduk>(
        urlId ? (kategoriProduk.find((k) => k.id === urlId) ?? null) : null,
    );

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = kategoriProduk.find((k) => k.id === urlId);

            if (found) {
                openDetail(found);
            }
        }
    }

    const totalJenisFallback = useMemo(
        () =>
            kategoriProduk.reduce(
                (acc, k) => acc + ringkasanKategoriProduk(k).totalJenis,
                0,
            ),
        [kategoriProduk],
    );

    const totalSiklusFallback = useMemo(
        () =>
            kategoriProduk.reduce(
                (acc, k) => acc + ringkasanKategoriProduk(k).totalSiklusAktif,
                0,
            ),
        [kategoriProduk],
    );

    const filteredKategori = useMemo(() => {
        let list = kategoriProduk;

        if (urlId) {
            const matchId = kategoriProduk.some((k) => k.id === urlId);

            if (matchId) {
                list = list.filter((k) => k.id === urlId);
            } else {
                const matchSub = masterSubBidangs.some((s) => s.id === urlId);

                if (matchSub) {
                    list = list.filter((k) => k.sub_bidang_id === urlId);
                } else {
                    const matchBidang = masterBidangs.some(
                        (b) => b.id === urlId,
                    );

                    if (matchBidang) {
                        list = list.filter(
                            (k) => k.sub_bidang?.bidang_id === urlId,
                        );
                    }
                }
            }
        }

        if (selectedBidangId !== 'all') {
            list = list.filter(
                (k) => k.sub_bidang?.bidang_id === selectedBidangId,
            );
        }

        if (selectedSubBidangId !== 'all') {
            list = list.filter((k) => k.sub_bidang_id === selectedSubBidangId);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (k) =>
                    k.nama_kategori.toLowerCase().includes(q) ||
                    (k.sub_bidang?.nama_sub_bidang || '')
                        .toLowerCase()
                        .includes(q) ||
                    (k.sub_bidang?.bidang?.nama_bidang || '')
                        .toLowerCase()
                        .includes(q) ||
                    (k.jenis_produk ?? []).some((j) =>
                        j.nama_jenis.toLowerCase().includes(q),
                    ),
            );
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_desc':
                sorted.sort((a, b) =>
                    b.nama_kategori.localeCompare(a.nama_kategori),
                );
                break;
            case 'sub_bidang_asc':
                sorted.sort((a, b) =>
                    (a.sub_bidang?.nama_sub_bidang || '').localeCompare(
                        b.sub_bidang?.nama_sub_bidang || '',
                    ),
                );
                break;
            case 'sub_bidang_desc':
                sorted.sort((a, b) =>
                    (b.sub_bidang?.nama_sub_bidang || '').localeCompare(
                        a.sub_bidang?.nama_sub_bidang || '',
                    ),
                );
                break;
            case 'jenis_desc':
                sorted.sort(
                    (a, b) =>
                        ringkasanKategoriProduk(b).totalJenis -
                        ringkasanKategoriProduk(a).totalJenis,
                );
                break;
            case 'jenis_asc':
                sorted.sort(
                    (a, b) =>
                        ringkasanKategoriProduk(a).totalJenis -
                        ringkasanKategoriProduk(b).totalJenis,
                );
                break;
            case 'siklus_desc':
                sorted.sort(
                    (a, b) =>
                        ringkasanKategoriProduk(b).totalSiklusAktif -
                        ringkasanKategoriProduk(a).totalSiklusAktif,
                );
                break;
            case 'katalog_desc':
                sorted.sort(
                    (a, b) =>
                        ringkasanKategoriProduk(b).totalProdukKatalog -
                        ringkasanKategoriProduk(a).totalProdukKatalog,
                );
                break;
            case 'terbaru':
                break;
            default:
                sorted.sort((a, b) =>
                    a.nama_kategori.localeCompare(b.nama_kategori),
                );
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(kategoriProduk, sorted, urlId);
    }, [
        kategoriProduk,
        masterSubBidangs,
        masterBidangs,
        selectedBidangId,
        selectedSubBidangId,
        searchQuery,
        sortBy,
        urlId,
    ]);

    const chipsSaring: PenyaringAktif[] = useMemo(() => {
        const chips: PenyaringAktif[] = [];

        if (urlId) {
            const baris = kategoriProduk.find((k) => k.id === urlId);
            const sub = masterSubBidangs.find((s) => s.id === urlId);
            const bidang = masterBidangs.find((b) => b.id === urlId);

            const label = baris
                ? 'Kategori Produk'
                : sub
                  ? 'Sub Bidang'
                  : bidang
                    ? 'Bidang'
                    : null;
            const nilai =
                baris?.nama_kategori ??
                sub?.nama_sub_bidang ??
                bidang?.nama_bidang ??
                null;

            if (label && nilai) {
                chips.push({
                    kunci: 'id',
                    label,
                    nilai,
                    onLepas: () => setUrlParams({ id: null, page: null }),
                });
            }
        }

        if (selectedBidangId !== 'all') {
            const bidang = masterBidangs.find((b) => b.id === selectedBidangId);

            chips.push({
                kunci: 'bidang',
                label: 'Bidang',
                nilai: bidang?.nama_bidang ?? null,
                onLepas: () =>
                    setUrlParams({
                        bidang: null,
                        bidang_id: null,
                        page: null,
                    }),
            });
        }

        if (selectedSubBidangId !== 'all') {
            const sub = masterSubBidangs.find(
                (s) => s.id === selectedSubBidangId,
            );

            chips.push({
                kunci: 'sub_bidang',
                label: 'Sub Bidang',
                nilai: sub?.nama_sub_bidang ?? null,
                onLepas: () =>
                    setUrlParams({
                        sub_bidang: null,
                        sub_bidang_id: null,
                        page: null,
                    }),
            });
        }

        return chips;
    }, [
        urlId,
        selectedBidangId,
        selectedSubBidangId,
        kategoriProduk,
        masterSubBidangs,
        masterBidangs,
        setUrlParams,
    ]);

    const focusTargetSources = useMemo(
        () => [...kategoriProduk, ...masterSubBidangs, ...masterBidangs],
        [kategoriProduk, masterSubBidangs, masterBidangs],
    );

    const handleExport = () => {
        const headers = [
            'ID',
            'Kategori Produk',
            'Induk Sub Bidang',
            'Bidang',
            'Jenis Produk',
            'Siklus Aktif',
            'Produk Katalog',
            'Terdaftar',
        ];
        const rows = filteredKategori.map((item) => {
            const { totalJenis, totalSiklusAktif, totalProdukKatalog } =
                ringkasanKategoriProduk(item);

            return [
                item.id,
                item.nama_kategori,
                item.sub_bidang?.nama_sub_bidang ?? '',
                item.sub_bidang?.bidang?.nama_bidang ?? '',
                totalJenis,
                totalSiklusAktif,
                totalProdukKatalog,
                item.created_at ?? '-',
            ];
        });
        exportToCsv('data_kategori_produk', headers, rows);
    };

    const handleReset = () => {
        setUrlParams({
            bidang: null,
            bidang_id: null,
            sub_bidang: null,
            sub_bidang_id: null,
            sort: null,
            id: null,
            page: null,
        });
        setSearchQuery('');
    };

    const columns: TableColumn<KategoriProduk>[] = [
        {
            key: 'nama',
            label: 'Kategori Produk',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <Tags className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="block w-full truncate rounded-sm text-left text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                        >
                            {item.nama_kategori}
                        </button>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                            {item.created_at ? `Sejak ${item.created_at}` : '-'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'sub_bidang',
            label: 'Induk Sub Bidang',
            width: '22%',
            render: (item) => (
                <div className="flex min-w-0 flex-col gap-0.5 py-1">
                    <span className="truncate text-xs font-medium text-foreground">
                        {item.sub_bidang ? (
                            <EntityLink
                                kind={ENTITY_KIND.SUB_BIDANG}
                                id={item.sub_bidang_id}
                                nama={item.sub_bidang.nama_sub_bidang}
                            >
                                {item.sub_bidang.nama_sub_bidang}
                            </EntityLink>
                        ) : (
                            <span className="text-muted-foreground">
                                Tanpa Induk
                            </span>
                        )}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                        {item.sub_bidang?.bidang ? (
                            <EntityLink
                                kind={ENTITY_KIND.BIDANG}
                                id={item.sub_bidang.bidang_id}
                                nama={item.sub_bidang.bidang.nama_bidang}
                            >
                                {item.sub_bidang.bidang.nama_bidang}
                            </EntityLink>
                        ) : (
                            '—'
                        )}
                    </span>
                </div>
            ),
        },
        {
            key: 'jenis',
            label: 'Jenis Produk',
            width: '20%',
            render: (item) => {
                const { totalJenis, komposisiLabel } =
                    ringkasanKategoriProduk(item);

                if (totalJenis === 0) {
                    return (
                        <div className="flex items-center py-1 text-xs text-muted-foreground tabular-nums">
                            0 Jenis Produk
                        </div>
                    );
                }

                return (
                    <div className="flex min-w-0 flex-col gap-0.5 py-1 tabular-nums">
                        <Link
                            href={`/dashboard/jenis-produk?id=${item.id}`}
                            className="truncate text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-2"
                            title={`Buka ${totalJenis} Jenis Produk terkait`}
                        >
                            {totalJenis.toLocaleString('id-ID')} Jenis Produk
                        </Link>
                        {komposisiLabel ? (
                            <span className="truncate text-[11px] text-muted-foreground">
                                {komposisiLabel}
                            </span>
                        ) : null}
                    </div>
                );
            },
        },
        {
            key: 'siklus',
            label: 'Siklus Aktif',
            width: '12%',
            render: (item) => {
                const { totalSiklusAktif } = ringkasanKategoriProduk(item);

                return (
                    <div
                        className={`flex items-center py-1 text-xs tabular-nums ${
                            totalSiklusAktif > 0
                                ? 'font-semibold text-foreground'
                                : 'text-muted-foreground'
                        }`}
                    >
                        {totalSiklusAktif.toLocaleString('id-ID')} Siklus
                    </div>
                );
            },
        },
        {
            key: 'katalog',
            label: 'Produk Katalog',
            width: '18%',
            render: (item) => {
                const { totalProdukKatalog } = ringkasanKategoriProduk(item);

                return (
                    <div
                        className={`flex items-center py-1 text-xs tabular-nums ${
                            totalProdukKatalog > 0
                                ? 'font-semibold text-foreground'
                                : 'text-muted-foreground'
                        }`}
                    >
                        {totalProdukKatalog.toLocaleString('id-ID')} Produk
                    </div>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '100px',
            render: (item, index) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openDetail(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Kategori Produk"
                        aria-label="Lihat Rincian Kategori Produk"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(item, false)}
                        style={
                            highlightEdit
                                ? {
                                      animation:
                                          'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                      animationDelay: `${Math.min(index * 65, 650)}ms`,
                                  }
                                : undefined
                        }
                        className="h-7 w-7 p-0 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                        title="Ubah Kategori Produk"
                        aria-label="Ubah Kategori Produk"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingKategori(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Kategori Produk"
                        aria-label="Hapus Kategori Produk"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const itemsPerPage = 8;
    const totalItems = filteredKategori.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedKategori = useMemo(
        () => filteredKategori.slice(startIndex, startIndex + itemsPerPage),
        [filteredKategori, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedKategori.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {kategoriProduk.length === 0
                            ? 'Belum ada kategori produk terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedKategori.map((item, index) => (
                        <KategoriProdukCard
                            key={item.id}
                            kategori={item}
                            index={startIndex + index}
                            highlightEdit={highlightEdit}
                            isFocused={urlId === item.id}
                            onViewDetail={openDetail}
                            onEdit={(target) => openEdit(target, false)}
                            onDelete={setDeletingKategori}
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

    const jumlahJenisTerhapus = deletingKategori
        ? ringkasanKategoriProduk(deletingKategori).totalJenis
        : 0;

    return (
        <DashboardLayout
            master={{
                bidangs: masterBidangs,
                subBidangs: masterSubBidangs,
                kategoriProduks: kategoriProduk,
            }}
        >
            <Head title="Data Kategori Produk - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Kategori Produk
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Pengelompokan jenis produk di bawah tiap sub bidang.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={openCreate}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Kategori Produk</span>
                    </Button>
                </div>

                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Kategori Produk"
                        value={stats?.total_kategori ?? kategoriProduk.length}
                        unit="Kategori"
                        icon={Tags}
                    />
                    <StatCard
                        title="Induk Sub Bidang"
                        value={
                            stats?.total_sub_bidang ?? masterSubBidangs.length
                        }
                        unit="Sub Bidang"
                        icon={FolderTree}
                        href="/dashboard/sub-bidang"
                    />
                    <StatCard
                        title="Total Jenis Produk"
                        value={stats?.total_jenis ?? totalJenisFallback}
                        unit="Jenis Produk"
                        icon={Sprout}
                        href="/dashboard/jenis-produk"
                    />
                    <StatCard
                        title="Siklus Tanam Aktif"
                        value={stats?.total_siklus_aktif ?? totalSiklusFallback}
                        unit="Siklus"
                        icon={Layers}
                        href="/dashboard/siklus-tanam"
                    />
                </div>

                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex h-8.5 w-48 items-center xl:w-56">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari kategori produk..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        <SearchableSelect
                            value={selectedBidangId}
                            onChange={setSelectedBidangId}
                            options={[
                                { value: 'all', label: 'Semua Bidang' },
                                ...masterBidangs.map((b) => ({
                                    value: b.id,
                                    label: b.nama_bidang,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 xl:w-40"
                            placeholder="Semua Bidang"
                        />

                        <SearchableSelect
                            value={selectedSubBidangId}
                            onChange={setSelectedSubBidangId}
                            options={[
                                { value: 'all', label: 'Semua Sub Bidang' },
                                ...filteredSubBidangOptions.map((s) => ({
                                    value: s.id,
                                    label: s.nama_sub_bidang,
                                    sublabel:
                                        s.bidang?.nama_bidang || undefined,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-40 xl:w-44"
                            placeholder="Semua Sub Bidang"
                        />

                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={SORT_OPTIONS}
                            size="sm"
                            clearable={false}
                            className="w-40 xl:w-44"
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

                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari kategori produk..."
                    filters={[
                        {
                            id: 'bidang',
                            label: 'Bidang',
                            value: selectedBidangId,
                            onChange: setSelectedBidangId,
                            options: [
                                { value: 'all', label: 'Semua Bidang' },
                                ...masterBidangs.map((b) => ({
                                    value: b.id,
                                    label: b.nama_bidang,
                                })),
                            ],
                        },
                        {
                            id: 'sub_bidang',
                            label: 'Induk Sub Bidang',
                            value: selectedSubBidangId,
                            onChange: setSelectedSubBidangId,
                            options: [
                                { value: 'all', label: 'Semua Sub Bidang' },
                                ...filteredSubBidangOptions.map((s) => ({
                                    value: s.id,
                                    label: s.nama_sub_bidang,
                                    sublabel:
                                        s.bidang?.nama_bidang || undefined,
                                })),
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={SORT_OPTIONS}
                    onReset={handleReset}
                />

                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    <FocusTargetNotice
                        urlId={urlId}
                        sumber={focusTargetSources}
                    />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredKategori}
                                    hideSearch={true}
                                    emptyMessage={
                                        kategoriProduk.length === 0
                                            ? 'Belum ada kategori produk terdaftar.'
                                            : 'Tidak ada data sesuai pencarian.'
                                    }
                                    itemsPerPage={itemsPerPage}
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

            <KategoriProdukDrawer
                isOpen={isCreateOpen || !!editingKategori}
                onClose={closeForm}
                onBack={handleBackFromForm}
                kategoriProduk={editingKategori}
                subBidangs={masterSubBidangs}
            />

            <KategoriProdukDetailDrawer
                detail={detailKategori}
                onClose={closeDetail}
                onEdit={(item) => openEdit(item, true)}
                onDelete={(item) => {
                    setDeletingKategori(item);
                    closeDetail();
                }}
            />

            <DeleteConfirmationModal
                isOpen={Boolean(deletingKategori)}
                onClose={() => setDeletingKategori(null)}
                onConfirm={() => {
                    if (deletingKategori) {
                        router.delete(destroy.url(deletingKategori.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingKategori(null),
                        });
                    }
                }}
                title="Hapus Kategori Produk"
                itemName={deletingKategori?.nama_kategori}
                itemType="kategori produk"
                description={
                    jumlahJenisTerhapus > 0
                        ? `Menghapus kategori ${deletingKategori?.nama_kategori ?? ''} akan ikut menghapus ${jumlahJenisTerhapus.toLocaleString('id-ID')} jenis produk di bawahnya beserta data produksi terkait. Tindakan ini tidak dapat dibatalkan.`
                        : undefined
                }
            />
        </DashboardLayout>
    );
}
