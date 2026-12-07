import { Head, Link, router } from '@inertiajs/react';
import {
    FolderTree,
    Plus,
    Edit2,
    Trash2,
    Library,
    Tags,
    Search,
    Download,
    Eye,
    Package,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { SubBidangDrawer } from '@/components/dashboard/forms/sub-bidang-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { TaksonomiDetailDrawer } from '@/components/dashboard/taksonomi-detail-drawer';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { useDrawerHistory } from '@/hooks/use-drawer-history';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/sub-bidang';
import type { Bidang, KategoriProduk, SubBidang } from '@/types/dashboard';

interface SubBidangIndexProps {
    subBidang: (SubBidang & {
        kategori_produk?: (KategoriProduk & { total_jenis?: number })[];
        total_kategori?: number;
        total_jenis?: number;
    })[];
    bidangs?: Bidang[];
    stats?: {
        total_sub_bidang: number;
        total_bidang: number;
        total_kategori: number;
        total_jenis: number;
    };
}

export default function SubBidangIndex({
    subBidang = [],
    bidangs = [],
    stats,
}: SubBidangIndexProps) {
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

    const sortSah = [
        'nama_asc',
        'nama_desc',
        'bidang_asc',
        'bidang_desc',
        'kategori_desc',
        'kategori_asc',
        'jenis_desc',
        'terbaru',
    ];
    const defaultSort = 'nama_asc';
    const sortBy = urlSort && sortSah.includes(urlSort) ? urlSort : defaultSort;

    const setSortBy = (sort: string) => {
        setUrlParams({
            sort: sort === defaultSort ? null : sort,
            page: null,
        });
    };

    const urlBidang = urlParams.get('bidang') || urlParams.get('bidang_id');
    const selectedBidangId = urlBidang || 'all';

    const setSelectedBidangId = (bidangId: string) => {
        setUrlParams({
            bidang: bidangId === 'all' ? null : bidangId,
            bidang_id: null,
            page: null,
        });
    };

    const [deletingSubBidang, setDeletingSubBidang] =
        useState<SubBidang | null>(null);

    const {
        detailItem: detailSubBidang,
        editingItem: editingSubBidang,
        isCreateOpen,
        openDetail,
        openCreate,
        openEdit,
        handleBackFromForm,
        closeForm,
        closeDetail,
    } = useDrawerHistory<SubBidang>(null);

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = subBidang.find((s) => s.id === urlId);

            if (found) {
                openDetail(found);
            }
        }
    }

    const masterBidangs = useMemo(() => {
        if (bidangs && bidangs.length > 0) {
            return bidangs;
        }

        const map = new Map<string, Bidang>();
        subBidang.forEach((item) => {
            if (item.bidang && !map.has(item.bidang.id)) {
                map.set(item.bidang.id, item.bidang);
            }
        });

        return [...map.values()].sort((a, b) =>
            (a.nama_bidang || '').localeCompare(b.nama_bidang || ''),
        );
    }, [bidangs, subBidang]);

    const totalSubBidangCount = stats?.total_sub_bidang ?? subBidang.length;
    const totalBidangCount = stats?.total_bidang ?? masterBidangs.length;
    const totalKategoriCount =
        stats?.total_kategori ??
        subBidang.reduce(
            (acc, s) =>
                acc + (s.total_kategori ?? s.kategori_produk?.length ?? 0),
            0,
        );
    const totalJenisCount =
        stats?.total_jenis ??
        subBidang.reduce((acc, s) => acc + (s.total_jenis ?? 0), 0);

    const filteredSubBidang = useMemo(() => {
        let list = subBidang;

        if (urlId) {
            const matchId = subBidang.some((s) => s.id === urlId);

            if (matchId) {
                list = list.filter((s) => s.id === urlId);
            } else {
                const matchBidang = subBidang.some(
                    (s) => s.bidang_id === urlId,
                );

                if (matchBidang) {
                    list = list.filter((s) => s.bidang_id === urlId);
                }
            }
        }

        if (selectedBidangId !== 'all') {
            list = list.filter((s) => s.bidang_id === selectedBidangId);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (s) =>
                    s.nama_sub_bidang.toLowerCase().includes(q) ||
                    (s.bidang?.nama_bidang || '').toLowerCase().includes(q),
            );
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_desc':
                sorted.sort((a, b) =>
                    b.nama_sub_bidang.localeCompare(a.nama_sub_bidang),
                );
                break;
            case 'bidang_asc':
                sorted.sort((a, b) =>
                    (a.bidang?.nama_bidang || '').localeCompare(
                        b.bidang?.nama_bidang || '',
                    ),
                );
                break;
            case 'bidang_desc':
                sorted.sort((a, b) =>
                    (b.bidang?.nama_bidang || '').localeCompare(
                        a.bidang?.nama_bidang || '',
                    ),
                );
                break;
            case 'kategori_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_kategori ?? b.kategori_produk?.length ?? 0) -
                        (a.total_kategori ?? a.kategori_produk?.length ?? 0),
                );
                break;
            case 'kategori_asc':
                sorted.sort(
                    (a, b) =>
                        (a.total_kategori ?? a.kategori_produk?.length ?? 0) -
                        (b.total_kategori ?? b.kategori_produk?.length ?? 0),
                );
                break;
            case 'jenis_desc':
                sorted.sort(
                    (a, b) => (b.total_jenis ?? 0) - (a.total_jenis ?? 0),
                );
                break;
            case 'terbaru':
                break;
            default:
                sorted.sort((a, b) =>
                    a.nama_sub_bidang.localeCompare(b.nama_sub_bidang),
                );
        }

        return withFocusRow(subBidang, sorted, urlId);
    }, [subBidang, selectedBidangId, searchQuery, sortBy, urlId]);

    const chipsSaring: PenyaringAktif[] = useMemo(() => {
        const chips: PenyaringAktif[] = [];

        if (urlId) {
            const baris = subBidang.find((s) => s.id === urlId);
            const induk = masterBidangs.find((b) => b.id === urlId);

            const label = baris ? 'Sub Bidang' : induk ? 'Bidang' : null;
            const nilai = baris?.nama_sub_bidang ?? induk?.nama_bidang ?? null;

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

            if (bidang) {
                chips.push({
                    kunci: 'bidang',
                    label: 'Bidang',
                    nilai: bidang.nama_bidang,
                    onLepas: () => setUrlParams({ bidang: null, page: null }),
                });
            }
        }

        return chips;
    }, [urlId, selectedBidangId, subBidang, masterBidangs, setUrlParams]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Sub Bidang',
            'Induk Bidang',
            'Kategori Produk',
            'Jenis Produk',
            'Terdaftar',
        ];
        const rows = filteredSubBidang.map((item) => [
            item.id,
            item.nama_sub_bidang,
            item.bidang?.nama_bidang ?? '',
            item.total_kategori ?? item.kategori_produk?.length ?? 0,
            item.total_jenis ?? 0,
            item.created_at ?? '',
        ]);
        exportToCsv('data_sub_bidang', headers, rows);
    };

    const handleReset = () => {
        setUrlParams({
            bidang: null,
            bidang_id: null,
            sort: null,
            id: null,
            page: null,
        });
        setSearchQuery('');
    };

    const columns: TableColumn<SubBidang>[] = [
        {
            key: 'nama',
            label: 'Sub Bidang',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <FolderTree className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="block w-full truncate rounded-sm text-left text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                        >
                            {item.nama_sub_bidang}
                        </button>
                    </div>
                </div>
            ),
        },
        {
            key: 'bidang',
            label: 'Induk Bidang',
            width: '22%',
            render: (item) => (
                <div className="min-w-0">
                    <span className="block truncate font-medium text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.BIDANG}
                            id={item.bidang_id}
                            nama={item.bidang?.nama_bidang}
                        >
                            {item.bidang?.nama_bidang || 'Tanpa Induk'}
                        </EntityLink>
                    </span>
                </div>
            ),
        },
        {
            key: 'kategori',
            label: 'Kategori Produk',
            width: '20%',
            render: (item) => {
                const count =
                    item.total_kategori ?? item.kategori_produk?.length ?? 0;

                if (count === 0) {
                    return (
                        <div className="flex items-center py-1 text-xs text-muted-foreground tabular-nums">
                            0 Kategori
                        </div>
                    );
                }

                return (
                    <div className="flex items-center py-1 tabular-nums">
                        <Link
                            href={`/dashboard/kategori-produk?id=${item.id}`}
                            className="text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-2"
                            title={`Buka ${count} Kategori Produk terkait`}
                        >
                            {count} Kategori
                        </Link>
                    </div>
                );
            },
        },
        {
            key: 'jenis',
            label: 'Jenis Produk',
            width: '12%',
            render: (item) => {
                const count = item.total_jenis ?? 0;

                if (count === 0) {
                    return (
                        <div className="flex items-center py-1 text-xs text-muted-foreground tabular-nums">
                            0 Jenis Produk
                        </div>
                    );
                }

                return (
                    <div className="flex items-center py-1 tabular-nums">
                        <Link
                            href={`/dashboard/jenis-produk?id=${item.id}`}
                            className="text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-2"
                            title={`Buka ${count} Jenis Produk terkait`}
                        >
                            {count} Jenis Produk
                        </Link>
                    </div>
                );
            },
        },
        {
            key: 'created_at',
            label: 'Terdaftar',
            width: '18%',
            render: (item) => (
                <div className="flex items-center py-1 text-xs text-muted-foreground tabular-nums">
                    {item.created_at || '-'}
                </div>
            ),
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
                        title="Lihat Rincian Sub Bidang"
                        aria-label="Lihat Rincian Sub Bidang"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(item)}
                        style={
                            highlightEdit
                                ? {
                                      animation:
                                          'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                      animationDelay: `${Math.min(index * 65, 650)}ms`,
                                  }
                                : undefined
                        }
                        className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground"
                        title="Ubah Sub Bidang"
                        aria-label="Ubah Sub Bidang"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingSubBidang(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Sub Bidang"
                        aria-label="Hapus Sub Bidang"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const itemsPerPage = 8;
    const totalItems = filteredSubBidang.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedSubBidang = useMemo(
        () => filteredSubBidang.slice(startIndex, startIndex + itemsPerPage),
        [filteredSubBidang, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedSubBidang.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {subBidang.length === 0
                            ? 'Belum ada sub bidang terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedSubBidang.map((item, index) => {
                        const countKat =
                            item.total_kategori ??
                            item.kategori_produk?.length ??
                            0;
                        const countJenis = item.total_jenis ?? 0;

                        return (
                            <div
                                key={item.id}
                                className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm ${
                                    urlId === item.id ? 'row-focus-flash' : ''
                                }`}
                            >
                                <div className="flex flex-col gap-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex min-w-0 items-start gap-2.5">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                                <FolderTree className="size-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openDetail(item)
                                                    }
                                                    className="block w-full truncate rounded-sm text-left text-sm leading-tight font-bold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                                                >
                                                    {item.nama_sub_bidang}
                                                </button>
                                                <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground tabular-nums">
                                                    {item.created_at
                                                        ? `Sejak ${item.created_at}`
                                                        : '-'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-foreground">
                                            Tingkat 2
                                        </span>
                                    </div>

                                    <div
                                        className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-foreground"
                                        title={
                                            item.bidang?.nama_bidang ||
                                            'Tanpa Induk'
                                        }
                                    >
                                        <span className="text-[11px] font-medium text-muted-foreground">
                                            Induk:
                                        </span>
                                        <span className="truncate">
                                            <EntityLink
                                                kind={ENTITY_KIND.BIDANG}
                                                id={item.bidang_id}
                                                nama={item.bidang?.nama_bidang}
                                            >
                                                {item.bidang?.nama_bidang ||
                                                    'Tanpa Induk'}
                                            </EntityLink>
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                                        <div>
                                            <p className="text-[11px] leading-none font-medium text-muted-foreground">
                                                Kategori Produk
                                            </p>
                                            <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                                                {countKat > 0 ? (
                                                    <Link
                                                        href={`/dashboard/kategori-produk?id=${item.id}`}
                                                        className="truncate text-sm font-bold text-foreground tabular-nums transition-colors hover:text-primary hover:underline"
                                                        title={`Buka ${countKat} Kategori Produk terkait`}
                                                    >
                                                        {countKat} Kategori
                                                    </Link>
                                                ) : (
                                                    <span className="truncate text-sm font-bold text-muted-foreground tabular-nums">
                                                        0 Kategori
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-[11px] leading-none font-medium text-muted-foreground">
                                                Jenis Produk
                                            </p>
                                            <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                                                {countJenis > 0 ? (
                                                    <Link
                                                        href={`/dashboard/jenis-produk?id=${item.id}`}
                                                        className="truncate text-sm font-bold text-foreground tabular-nums transition-colors hover:text-primary hover:underline"
                                                        title={`Buka ${countJenis} Jenis Produk terkait`}
                                                    >
                                                        {countJenis} Jenis
                                                        Produk
                                                    </Link>
                                                ) : (
                                                    <span className="truncate text-sm font-bold text-muted-foreground tabular-nums">
                                                        0 Jenis Produk
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center justify-end border-t border-border/60 pt-3 text-xs text-muted-foreground">
                                    <div className="flex shrink-0 items-center gap-1">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => openDetail(item)}
                                            className="h-7 w-7 p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                            title="Lihat Rincian Sub Bidang"
                                        >
                                            <Eye className="size-3.5" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => openEdit(item)}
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
                                            title="Ubah Sub Bidang"
                                        >
                                            <Edit2 className="size-3.5" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                                setDeletingSubBidang(item)
                                            }
                                            className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                            title="Hapus Sub Bidang"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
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
        <DashboardLayout>
            <Head title="Data Sub Bidang - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Sub Bidang
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Pengelompokan turunan dari tiap bidang jenis produk.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={openCreate}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Sub Bidang</span>
                    </Button>
                </div>

                <div className="hidden grid-cols-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total Sub Bidang"
                        value={totalSubBidangCount}
                        unit="Sub Bidang"
                        icon={FolderTree}
                    />
                    <StatCard
                        title="Induk Bidang"
                        value={totalBidangCount}
                        unit="Bidang"
                        icon={Library}
                    />
                    <StatCard
                        title="Total Kategori Produk"
                        value={totalKategoriCount}
                        unit="Kategori"
                        icon={Tags}
                    />
                    <StatCard
                        title="Total Jenis Produk"
                        value={totalJenisCount}
                        unit="Jenis"
                        icon={Package}
                    />
                </div>

                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex h-8.5 w-52 items-center sm:w-60">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari sub bidang atau bidang..."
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
                            className="w-40 sm:w-44"
                            placeholder="Semua Bidang"
                        />

                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A-Z)' },
                                { value: 'nama_desc', label: 'Nama (Z-A)' },
                                {
                                    value: 'bidang_asc',
                                    label: 'Bidang (A-Z)',
                                },
                                {
                                    value: 'bidang_desc',
                                    label: 'Bidang (Z-A)',
                                },
                                {
                                    value: 'kategori_desc',
                                    label: 'Kategori Terbanyak',
                                },
                                {
                                    value: 'kategori_asc',
                                    label: 'Kategori Tersedikit',
                                },
                                {
                                    value: 'jenis_desc',
                                    label: 'Jenis Produk Terbanyak',
                                },
                                { value: 'terbaru', label: 'Terbaru' },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-44 sm:w-48"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex items-center gap-2">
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
                    searchPlaceholder="Cari sub bidang atau bidang..."
                    filters={[
                        {
                            id: 'bidang',
                            label: 'Induk Bidang',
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
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A-Z)' },
                        { value: 'nama_desc', label: 'Nama (Z-A)' },
                        { value: 'bidang_asc', label: 'Bidang (A-Z)' },
                        { value: 'bidang_desc', label: 'Bidang (Z-A)' },
                        {
                            value: 'kategori_desc',
                            label: 'Kategori Terbanyak',
                        },
                        {
                            value: 'kategori_asc',
                            label: 'Kategori Tersedikit',
                        },
                        {
                            value: 'jenis_desc',
                            label: 'Jenis Produk Terbanyak',
                        },
                        { value: 'terbaru', label: 'Terbaru' },
                    ]}
                    onReset={handleReset}
                />

                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredSubBidang}
                                    hideSearch={true}
                                    itemsPerPage={8}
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

            <SubBidangDrawer
                isOpen={isCreateOpen || !!editingSubBidang}
                onClose={closeForm}
                onBack={handleBackFromForm}
                subBidang={editingSubBidang}
                bidangs={masterBidangs}
            />

            <TaksonomiDetailDrawer
                detail={
                    detailSubBidang
                        ? {
                              nama: detailSubBidang.nama_sub_bidang,
                              tingkat: 'Level 2 klasifikasi jenis produk',
                              baris: [
                                  {
                                      label: 'Induk Bidang',
                                      nilai: detailSubBidang.bidang ? (
                                          <EntityLink
                                              kind={ENTITY_KIND.BIDANG}
                                              id={detailSubBidang.bidang_id}
                                              nama={
                                                  detailSubBidang.bidang
                                                      .nama_bidang
                                              }
                                          >
                                              {
                                                  detailSubBidang.bidang
                                                      .nama_bidang
                                              }
                                          </EntityLink>
                                      ) : (
                                          'Tanpa Induk'
                                      ),
                                  },
                                  {
                                      label: 'Tingkat Klasifikasi',
                                      nilai: 'Level 2 dari 4',
                                  },
                                  {
                                      label: 'Terdaftar Sejak',
                                      nilai: detailSubBidang.created_at || '-',
                                  },
                              ],
                              bento: [
                                  {
                                      label: 'Kategori Produk',
                                      nilai:
                                          detailSubBidang.total_kategori ??
                                          detailSubBidang.kategori_produk
                                              ?.length ??
                                          0,
                                      keterangan: 'Kategori terhubung',
                                      href: `/dashboard/kategori-produk?sub_bidang=${detailSubBidang.id}`,
                                  },
                                  {
                                      label: 'Jenis Produk',
                                      nilai: detailSubBidang.total_jenis ?? 0,
                                      keterangan: 'Jenis Produk terhubung',
                                      href: `/dashboard/jenis-produk?search=${encodeURIComponent(detailSubBidang.nama_sub_bidang)}`,
                                  },
                                  {
                                      label: 'Status Konfigurasi',
                                      nilai:
                                          (detailSubBidang.total_kategori ??
                                              detailSubBidang.kategori_produk
                                                  ?.length ??
                                              0) > 0
                                              ? 'Terstruktur'
                                              : 'Perlu Konfigurasi',
                                      keterangan:
                                          (detailSubBidang.total_jenis ?? 0) > 0
                                              ? `${detailSubBidang.total_jenis} jenis produk terdaftar`
                                              : 'Belum ada jenis produk',
                                  },
                                  {
                                      label: 'Hirarki Taksonomi',
                                      nilai: 'Tingkat 2',
                                      keterangan: 'Bidang → Sub Bidang',
                                  },
                              ],
                              turunan: {
                                  label: 'Kategori Produk',
                                  item: (
                                      detailSubBidang.kategori_produk ?? []
                                  ).map((k) => ({
                                      kind: ENTITY_KIND.KATEGORI_PRODUK,
                                      id: k.id,
                                      nama: k.nama_kategori,
                                      extra:
                                          k.total_jenis !== undefined
                                              ? `${k.total_jenis} jenis`
                                              : undefined,
                                  })),
                              },
                          }
                        : null
                }
                onClose={closeDetail}
                onEdit={() => {
                    if (detailSubBidang) {
                        openEdit(detailSubBidang, true);
                    }
                }}
                onDelete={() => {
                    if (detailSubBidang) {
                        setDeletingSubBidang(detailSubBidang);
                        closeDetail();
                    }
                }}
            />

            <DeleteConfirmationModal
                isOpen={Boolean(deletingSubBidang)}
                onClose={() => setDeletingSubBidang(null)}
                onConfirm={() => {
                    if (deletingSubBidang) {
                        router.delete(destroy.url(deletingSubBidang.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingSubBidang(null),
                        });
                    }
                }}
                title="Hapus Data Sub Bidang"
                itemName={deletingSubBidang?.nama_sub_bidang}
                itemType="data sub bidang"
            />
        </DashboardLayout>
    );
}
