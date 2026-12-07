import { Head, Link, router } from '@inertiajs/react';
import {
    Download,
    Edit2,
    Eye,
    FolderTree,
    Layers,
    Library,
    Plus,
    Search,
    Sprout,
    Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import { BidangDetailDrawer } from '@/components/dashboard/bidang-detail-drawer';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { BidangDrawer } from '@/components/dashboard/forms/bidang-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { useDrawerHistory } from '@/hooks/use-drawer-history';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/bidang';
import type { Bidang, SubBidang } from '@/types/dashboard';

interface BidangIndexProps {
    bidang: (Bidang & {
        sub_bidang?: SubBidang[];
        total_sub_bidang?: number;
        total_kategori?: number;
        total_jenis?: number;
    })[];
    stats?: {
        total_bidang: number;
        total_sub_bidang: number;
        total_kategori: number;
        total_jenis: number;
    };
}

/**
 * Halaman master Bidang — level 1 klasifikasi 4 tingkat SRS v1.3
 * (Bidang -> Sub Bidang -> Kategori Produk -> Jenis Produk).
 */
export default function BidangIndex({ bidang = [], stats }: BidangIndexProps) {
    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
        setUrlParams,
    } = useDashboardParams();

    const [sortBy, setSortBy] = useState('nama_asc');
    const [deletingBidang, setDeletingBidang] = useState<Bidang | null>(null);

    // Otomasi riwayat drawer (View -> Edit -> Back -> View)
    const {
        detailItem: detailBidang,
        editingItem: editingBidang,
        isCreateOpen,
        openDetail,
        openCreate,
        openEdit,
        handleBackFromForm,
        closeForm,
        closeDetail,
    } = useDrawerHistory<Bidang>(null);

    const handleDelete = (item: Bidang) => {
        setDeletingBidang(item);
    };

    const totalSubBidang = useMemo(
        () =>
            bidang.reduce(
                (acc, b) =>
                    acc + (b.total_sub_bidang ?? b.sub_bidang?.length ?? 0),
                0,
            ),
        [bidang],
    );

    const totalKategori = useMemo(
        () => bidang.reduce((acc, b) => acc + (b.total_kategori ?? 0), 0),
        [bidang],
    );

    const totalJenis = useMemo(
        () => bidang.reduce((acc, b) => acc + (b.total_jenis ?? 0), 0),
        [bidang],
    );

    const filteredBidang = useMemo(() => {
        let list = bidang;

        if (urlId) {
            list = list.filter((b) => b.id === urlId);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((b) => b.nama_bidang.toLowerCase().includes(q));
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_desc':
                sorted.sort((a, b) =>
                    b.nama_bidang.localeCompare(a.nama_bidang),
                );
                break;
            case 'sub_bidang_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_sub_bidang ?? b.sub_bidang?.length ?? 0) -
                        (a.total_sub_bidang ?? a.sub_bidang?.length ?? 0),
                );
                break;
            case 'kategori_desc':
                sorted.sort(
                    (a, b) => (b.total_kategori ?? 0) - (a.total_kategori ?? 0),
                );
                break;
            case 'jenis_desc':
                sorted.sort(
                    (a, b) => (b.total_jenis ?? 0) - (a.total_jenis ?? 0),
                );
                break;
            default:
                sorted.sort((a, b) =>
                    a.nama_bidang.localeCompare(b.nama_bidang),
                );
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(bidang, sorted, urlId);
    }, [bidang, searchQuery, sortBy, urlId]);

    /**
     * Parameter `id` mengecilkan daftar jadi satu baris. Penyaring itu tidak
     * punya kontrol di halaman ini, jadi chip di baris alat yang menyebutnya
     * sekaligus menyediakan jalan keluarnya.
     */
    const chipsSaring: PenyaringAktif[] = urlId
        ? [
              {
                  kunci: 'id',
                  label: 'Bidang',
                  nilai:
                      bidang.find((b) => b.id === urlId)?.nama_bidang ?? null,
                  onLepas: () => setUrlParams({ id: null, page: null }),
              },
          ]
        : [];

    const handleExport = () => {
        const headers = [
            'ID',
            'Bidang',
            'Sub Bidang',
            'Kategori Produk',
            'Jenis Produk',
            'Terdaftar',
        ];
        const rows = filteredBidang.map((item) => [
            item.id,
            item.nama_bidang,
            item.total_sub_bidang ?? item.sub_bidang?.length ?? 0,
            item.total_kategori ?? 0,
            item.total_jenis ?? 0,
            item.created_at || '-',
        ]);
        exportToCsv('data_bidang', headers, rows);
    };

    const columns: TableColumn<Bidang>[] = [
        {
            key: 'nama',
            label: 'Bidang',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <Library className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="block w-full truncate rounded-sm text-left text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                        >
                            {item.nama_bidang}
                        </button>
                    </div>
                </div>
            ),
        },
        {
            key: 'sub_bidang',
            label: 'Sub Bidang',
            width: '22%',
            render: (item) => {
                const count =
                    item.total_sub_bidang ?? item.sub_bidang?.length ?? 0;

                if (count === 0) {
                    return (
                        <div className="flex items-center py-1 text-xs text-muted-foreground tabular-nums">
                            0 Sub Bidang
                        </div>
                    );
                }

                return (
                    <div className="flex items-center py-1 tabular-nums">
                        <Link
                            href={`/dashboard/sub-bidang?id=${item.id}`}
                            className="text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-2"
                            title={`Buka ${count} Sub Bidang terkait`}
                        >
                            {count} Sub Bidang
                        </Link>
                    </div>
                );
            },
        },
        {
            key: 'kategori',
            label: 'Kategori Produk',
            width: '20%',
            render: (item) => {
                const count = item.total_kategori ?? 0;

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
                        title="Lihat Rincian Bidang"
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
                        className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                        title="Ubah Bidang"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Bidang"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBidang.length === 0 ? (
                <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                    {bidang.length === 0
                        ? 'Belum ada bidang terdaftar.'
                        : 'Tidak ada data sesuai pencarian.'}
                </div>
            ) : (
                filteredBidang.map((item, index) => {
                    const countSub =
                        item.total_sub_bidang ?? item.sub_bidang?.length ?? 0;
                    const countKat = item.total_kategori ?? 0;
                    const countJenis = item.total_jenis ?? 0;

                    return (
                        <div
                            key={item.id}
                            className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150 ${
                                urlId === item.id ? 'row-focus-flash' : ''
                            }`}
                        >
                            <div className="flex flex-col gap-3">
                                {/* Header: Ikon + Nama Bidang + Badge Level */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex min-w-0 items-start gap-2.5">
                                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                            <Library className="size-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => openDetail(item)}
                                                className="block w-full truncate rounded-sm text-left text-sm leading-tight font-bold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                                            >
                                                {item.nama_bidang}
                                            </button>
                                        </div>
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-foreground">
                                        Tingkat 1
                                    </span>
                                </div>

                                {/* Bento Karakteristik 2-Kolom (Identik dengan Chapter & Lahan) */}
                                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                                    <div>
                                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                                            Sub Bidang
                                        </p>
                                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                                            {countSub > 0 ? (
                                                <Link
                                                    href={`/dashboard/sub-bidang?id=${item.id}`}
                                                    className="truncate text-sm font-bold text-foreground tabular-nums transition-colors hover:text-primary hover:underline"
                                                    title={`Buka ${countSub} Sub Bidang terkait`}
                                                >
                                                    {countSub} Sub Bidang
                                                </Link>
                                            ) : (
                                                <span className="truncate text-sm font-bold text-muted-foreground tabular-nums">
                                                    0 Sub Bidang
                                                </span>
                                            )}
                                            {countKat > 0 ? (
                                                <Link
                                                    href={`/dashboard/kategori-produk?id=${item.id}`}
                                                    className="truncate text-[11px] font-medium text-muted-foreground tabular-nums transition-colors hover:text-primary hover:underline"
                                                    title={`Buka ${countKat} Kategori Produk terkait`}
                                                >
                                                    {countKat} Kategori
                                                </Link>
                                            ) : (
                                                <span className="truncate text-[11px] font-medium text-muted-foreground tabular-nums">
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
                                                    {countJenis} Jenis Produk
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

                            {/* Footer Card: Tombol Aksi */}
                            <div className="mt-3 flex items-center justify-end border-t border-border/60 pt-3 text-xs text-muted-foreground">
                                <div className="flex shrink-0 items-center gap-1">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => openDetail(item)}
                                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                                        title="Lihat Rincian Bidang"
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
                                        className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                                        title="Ubah Bidang"
                                    >
                                        <Edit2 className="size-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleDelete(item)}
                                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                        title="Hapus Bidang"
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
    );

    return (
        <DashboardLayout>
            <Head title="Data Bidang - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Bidang
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Tingkat 1 klasifikasi produk.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={openCreate}
                        className="hidden shrink-0 gap-1.5 md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Bidang</span>
                    </Button>
                </div>

                {/* 2. 4 Bento Cards Simetris (Identik dengan Chapter, Kecamatan, Lahan) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Bidang"
                        value={stats?.total_bidang ?? bidang.length}
                        unit="Bidang"
                        icon={Library}
                    />
                    <StatCard
                        title="Total Sub Bidang"
                        value={stats?.total_sub_bidang ?? totalSubBidang}
                        unit="Sub Bidang"
                        icon={FolderTree}
                    />
                    <StatCard
                        title="Total Kategori Produk"
                        value={stats?.total_kategori ?? totalKategori}
                        unit="Kategori"
                        icon={Layers}
                    />
                    <StatCard
                        title="Total Jenis Produk"
                        value={stats?.total_jenis ?? totalJenis}
                        unit="Jenis Produk"
                        icon={Sprout}
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex h-8.5 w-52 items-center sm:w-64">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari bidang..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A–Z)' },
                                { value: 'nama_desc', label: 'Nama (Z–A)' },
                                {
                                    value: 'sub_bidang_desc',
                                    label: 'Sub Bidang Terbanyak',
                                },
                                {
                                    value: 'kategori_desc',
                                    label: 'Kategori Terbanyak',
                                },
                                {
                                    value: 'jenis_desc',
                                    label: 'Jenis Produk Terbanyak',
                                },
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
                            className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40"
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

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari bidang..."
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A–Z)' },
                        { value: 'nama_desc', label: 'Nama (Z–A)' },
                        {
                            value: 'sub_bidang_desc',
                            label: 'Sub Bidang Terbanyak',
                        },
                        {
                            value: 'kategori_desc',
                            label: 'Kategori Terbanyak',
                        },
                        {
                            value: 'jenis_desc',
                            label: 'Jenis Produk Terbanyak',
                        },
                    ]}
                    onReset={() => setSortBy('nama_asc')}
                />

                {/* 4. Table vs Grid Presentation */}
                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredBidang}
                                    hideSearch={true}
                                    emptyMessage={
                                        searchQuery
                                            ? 'Tidak ada data sesuai pencarian.'
                                            : 'Belum ada bidang terdaftar.'
                                    }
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

            {/* Modal Drawer Tambah / Edit Bidang (Mendukung Back Navigasi Otomatis) */}
            <BidangDrawer
                isOpen={isCreateOpen || !!editingBidang}
                onClose={closeForm}
                onBack={handleBackFromForm}
                bidang={editingBidang}
            />

            {/* Drawer Rincian Komprehensif Bidang */}
            <BidangDetailDrawer
                detail={detailBidang}
                onClose={closeDetail}
                onEdit={(item) => openEdit(item, true)}
                onDelete={(item) => {
                    handleDelete(item);
                    closeDetail();
                }}
            />

            {/* Modal Popup Konfirmasi Hapus Bidang */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingBidang)}
                onClose={() => setDeletingBidang(null)}
                onConfirm={() => {
                    if (deletingBidang) {
                        router.delete(destroy.url(deletingBidang.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingBidang(null),
                        });
                    }
                }}
                title="Hapus Bidang"
                itemName={deletingBidang?.nama_bidang}
                itemType="bidang"
            />
        </DashboardLayout>
    );
}
