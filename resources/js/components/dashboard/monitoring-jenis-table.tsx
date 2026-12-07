import { router, usePage } from '@inertiajs/react';
import { Download, Eye } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import type { FilterState } from '@/components/dashboard/filter-modal';
import { FilterModal } from '@/components/dashboard/filter-modal';
import { SiklusTanamDrawer } from '@/components/dashboard/forms/siklus-tanam-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import {
    exportToCsv,
    formatKecamatan,
    getProgressColorTokens,
} from '@/lib/utils';
import { destroy } from '@/routes/siklus-tanam';
import type {
    ChapterPasar,
    JenisProduk,
    KategoriProduk,
    Kecamatan,
    Lahan,
    Produk,
} from '@/types/dashboard';

export interface MonitoringJenisTableProps {
    products: Produk[];
    master: {
        chapters: ChapterPasar[];
        kecamatans: Kecamatan[];
        kategoriProduks: KategoriProduk[];
        jenisProduks: JenisProduk[];
        lahans: Lahan[];
    };
    chapterPasarId?: string | null;
    exportFilename?: string;
    title?: string;
}

export function MonitoringJenisTable({
    products = [],
    master,
    chapterPasarId,
    exportFilename = 'overview_stok',
    title = 'Monitoring Jenis Produk & Pasokan',
}: MonitoringJenisTableProps) {
    const page = usePage();

    const urlParams = useMemo(() => {
        try {
            return new URL(page.url, 'http://localhost').searchParams;
        } catch {
            return new URLSearchParams();
        }
    }, [page.url]);

    const urlSearch = urlParams.get('search') || '';
    const urlAction = urlParams.get('action');

    const [activeTab, setActiveTab] = useState<string>('Semua');
    const [searchQuery, setSearchQuery] = useState(urlSearch);
    const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

    if (urlSearch !== prevUrlSearch) {
        setPrevUrlSearch(urlSearch);
        setSearchQuery(urlSearch);
    }

    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [filters, setFilters] = useState<FilterState>({});
    const [editingProduct, setEditingProduct] = useState<Produk | null>(null);
    const [deletingProduct, setDeletingProduct] = useState<Produk | null>(null);
    const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);

    const [prevUrlAction, setPrevUrlAction] = useState<string | null>(
        urlAction,
    );

    if (urlAction !== prevUrlAction) {
        setPrevUrlAction(urlAction);

        if (urlAction === 'catat-tanam' || urlAction === 'siklus') {
            setIsEditDrawerOpen(true);
        }
    }

    const hasActiveFilter = Boolean(
        filters.chapterId || filters.kecamatanId || filters.kategoriId,
    );

    /**
     * Admin chapter menerima tabel yang sudah dibatasi ke chapter-nya lewat
     * prop, dan tidak ada pemilih chapter di sini. Chip lingkup menyebut batas
     * itu supaya jumlah barisnya tidak terbaca sebagai data yang hilang.
     */
    const chipsLingkup: PenyaringAktif[] = useMemo(() => {
        if (!chapterPasarId) {
            return [];
        }

        const chapter = master.chapters.find((c) => c.id === chapterPasarId);

        return [
            {
                kunci: 'chapter-lingkup',
                label: 'Chapter',
                nilai: chapter?.nama ?? null,
            },
        ];
    }, [chapterPasarId, master.chapters]);

    const filteredProducts = useMemo(() => {
        return products.filter((item) => {
            if (activeTab === 'Tersedia' && item.status_stok !== 'Tersedia') {
                return false;
            }

            if (
                activeTab === 'Menunggu Panen' &&
                item.status_stok !== 'Menunggu Panen'
            ) {
                return false;
            }

            if (chapterPasarId) {
                const itemChapterId =
                    item.lahan?.kecamatan?.chapter_pasar?.id ||
                    item.lahan?.user?.chapter_pasar_id;

                if (itemChapterId && itemChapterId !== chapterPasarId) {
                    return false;
                }
            }

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchName = item.nama_jenis.toLowerCase().includes(q);
                const matchFarmer = (item.lahan?.user?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchLocation = chapterPasarId
                    ? (item.lahan?.kecamatan?.nama || '')
                          .toLowerCase()
                          .includes(q)
                    : (item.lahan?.kecamatan?.chapter_pasar?.nama || '')
                          .toLowerCase()
                          .includes(q);

                if (!matchName && !matchFarmer && !matchLocation) {
                    return false;
                }
            }

            if (filters.chapterId) {
                const itemChapterId = item.lahan?.kecamatan?.chapter_pasar?.id;

                if (itemChapterId !== filters.chapterId) {
                    return false;
                }
            }

            if (filters.kecamatanId) {
                const itemKecamatanId = item.lahan?.kecamatan?.id;

                if (itemKecamatanId !== filters.kecamatanId) {
                    return false;
                }
            }

            if (filters.kategoriId) {
                const itemKategoriId = item.jenis_produk?.kategori_produk?.id;

                if (itemKategoriId !== filters.kategoriId) {
                    return false;
                }
            }

            return true;
        });
    }, [products, activeTab, chapterPasarId, searchQuery, filters]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Petani',
            'Jenis Produk',
            'Stok',
            chapterPasarId ? 'Kecamatan' : 'Chapter',
            'Status',
            'Tanggal Update',
        ];
        const rows = filteredProducts.map((p) => [
            p.id,
            p.lahan?.user?.nama || 'Petani',
            p.nama_jenis,
            p.stok_kuantitas || `${p.populasi} Kg`,
            chapterPasarId
                ? p.lahan?.kecamatan?.nama || 'Kecamatan'
                : p.lahan?.kecamatan?.chapter_pasar?.nama || 'Chapter Pasar',
            p.status_stok,
            p.created_at || new Date().toLocaleDateString('id-ID'),
        ]);

        exportToCsv(exportFilename, headers, rows);
    };

    const columns: TableColumn<Produk>[] = [
        {
            key: 'petani',
            label: 'Petani Mitra',
            width: '24%',
            render: (item) => {
                const farmerName = item.lahan?.user?.nama || 'Petani Mitra';

                return (
                    <div className="flex min-w-0 items-center gap-2">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-[10px] font-bold text-muted-foreground">
                            {farmerName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={item.lahan?.user?.id}
                                    nama={item.lahan?.user?.nama}
                                >
                                    {farmerName}
                                </EntityLink>
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.LAHAN}
                                    id={item.lahan?.id}
                                    nama={item.lahan?.nama_lahan}
                                >
                                    {item.lahan?.nama_lahan || 'Lahan Tanaman'}
                                </EntityLink>
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'jenis',
            label: 'Jenis Produk',
            width: chapterPasarId ? '24%' : '22%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.JENIS_PRODUK}
                            id={item.jenis_id}
                            nama={item.nama_jenis}
                        >
                            {item.nama_jenis}
                        </EntityLink>
                    </p>
                    <span className="text-[11px] text-primary">
                        <EntityLink
                            kind={ENTITY_KIND.KATEGORI_PRODUK}
                            id={item.jenis_produk?.kategori_produk?.id}
                            nama={
                                item.jenis_produk?.kategori_produk
                                    ?.nama_kategori
                            }
                        >
                            {item.jenis_produk?.kategori_produk
                                ?.nama_kategori || 'Pangan'}
                        </EntityLink>
                    </span>
                </div>
            ),
        },
        {
            key: 'stok',
            label: chapterPasarId ? 'Stok Terdata' : 'Stok / Panen',
            width: '18%',
            render: (item) => (
                <div className="tabular-nums">
                    <p className="font-semibold text-foreground">
                        {item.stok_kuantitas || `${item.populasi} Kg`}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                        Luas: {item.lahan?.luas_lahan || 0} m²
                    </p>
                </div>
            ),
        },
        {
            key: chapterPasarId ? 'kecamatan' : 'chapter',
            label: chapterPasarId ? 'Kecamatan Lahan' : 'Chapter Pasar',
            width: '18%',
            render: (item) => {
                if (chapterPasarId) {
                    return (
                        <span className="block truncate text-muted-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.KECAMATAN}
                                id={item.lahan?.kecamatan?.id}
                                nama={item.lahan?.kecamatan?.nama}
                            >
                                {formatKecamatan(item.lahan?.kecamatan?.nama)}
                            </EntityLink>
                        </span>
                    );
                }

                return (
                    <div className="min-w-0">
                        <span className="block truncate font-medium text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.CHAPTER}
                                id={item.lahan?.kecamatan?.chapter_pasar?.id}
                                nama={
                                    item.lahan?.kecamatan?.chapter_pasar?.nama
                                }
                            >
                                {item.lahan?.kecamatan?.chapter_pasar?.nama ||
                                    'Chapter'}
                            </EntityLink>
                        </span>
                        <p className="truncate text-[11px] text-muted-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.KECAMATAN}
                                id={item.lahan?.kecamatan?.id}
                                nama={item.lahan?.kecamatan?.nama}
                            >
                                {formatKecamatan(item.lahan?.kecamatan?.nama)}
                            </EntityLink>
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'status',
            label: 'Status',
            width: '14%',
            render: (item) => {
                const prog =
                    item.progress_tanam ??
                    (item.status_stok === 'Tersedia' ? 100 : 0);
                const tokens = getProgressColorTokens(
                    prog,
                    item.sisa_hari ?? item.status_stok,
                );
                const isReady = item.status_stok === 'Tersedia' || prog >= 100;
                const statusText = isReady
                    ? 'Tersedia'
                    : item.estimasi_panen_compact &&
                        item.estimasi_panen_compact !== '-'
                      ? item.estimasi_panen_compact
                      : item.status_stok;

                return (
                    <span
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold"
                        style={tokens.badgeStyle}
                    >
                        <span
                            className="size-1.5 rounded-full"
                            style={tokens.dotStyle}
                        />
                        <span>{statusText}</span>
                    </span>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '10%',
            render: (item) => (
                <div className="flex items-center justify-end">
                    <EntityLink
                        kind={ENTITY_KIND.SIKLUS_TANAM}
                        id={item.id}
                        className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <Eye className="size-3.5 shrink-0" />
                    </EntityLink>
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="hidden flex-col gap-2 md:flex">
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-muted-foreground">
                        {title}
                    </h2>
                </div>

                <ActiveFilterChips lingkup={chipsLingkup} />

                <DataTable
                    columns={columns}
                    data={filteredProducts}
                    filterTabs={['Semua', 'Tersedia', 'Menunggu Panen']}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari jenis produk atau petani..."
                    onFilterClick={() => setIsFilterModalOpen(true)}
                    hasActiveFilter={hasActiveFilter}
                    itemsPerPage={8}
                    emptyMessage="Tidak ada data jenis tercatat sesuai filter saat ini."
                    actionsHeader={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExport}
                            className="h-8 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs font-normal text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40 sm:text-xs"
                        >
                            <Download className="size-3.5 shrink-0 text-muted-foreground" />
                            <span>Ekspor CSV</span>
                        </Button>
                    }
                />
            </div>

            {/* Modal Filter */}
            <FilterModal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                onApply={(applied) => setFilters(applied)}
                onReset={() => setFilters({})}
                currentFilters={filters}
                chapters={master.chapters}
                kecamatans={master.kecamatans}
                kategoriProduks={master.kategoriProduks}
            />

            {/* Modal Hapus */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingProduct)}
                onClose={() => setDeletingProduct(null)}
                onConfirm={async () => {
                    if (deletingProduct) {
                        router.delete(destroy.url(deletingProduct.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingProduct(null),
                        });
                    }
                }}
                itemName={deletingProduct?.nama_jenis}
                itemType="siklus tanam jenis"
            />

            {/* Drawer Form Catat Siklus Tanam */}
            <SiklusTanamDrawer
                isOpen={isEditDrawerOpen}
                onClose={() => {
                    setIsEditDrawerOpen(false);
                    setEditingProduct(null);
                }}
                produk={editingProduct}
                jenisProduks={master.jenisProduks}
                lahans={master.lahans}
            />
        </>
    );
}

export default MonitoringJenisTable;
