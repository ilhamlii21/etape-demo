import { Head, router } from '@inertiajs/react';
import {
    Building,
    Plus,
    Edit2,
    Trash2,
    Search,
    Eye,
    Download,
    Trees,
    Store,
    Clock,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { KecamatanDrawer } from '@/components/dashboard/forms/kecamatan-drawer';
import { KecamatanCard } from '@/components/dashboard/kecamatan-card';
import { KecamatanDetailDrawer } from '@/components/dashboard/kecamatan-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { penyaringUrlTanpaKontrol } from '@/lib/filter-aktif';
import { formatKecamatan, exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/kecamatan';
import type { ChapterPasar, Kecamatan } from '@/types/dashboard';

interface KecamatanPageProps {
    chapters: ChapterPasar[];
    kecamatans: Kecamatan[];
    stats?: {
        total_kecamatans?: number;
        total_chapters?: number;
        total_lahan?: number;
        total_pendings?: number;
        total_luas_m2?: number;
        total_stok_ton?: number;
    };
}

export default function KecamatanPage({
    chapters = [],
    kecamatans = [],
    stats,
}: KecamatanPageProps) {
    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
        urlSort,
        urlParams,
        setUrlParams,
    } = useDashboardParams();

    const sortSah = [
        'nama_asc',
        'nama_desc',
        'petak_desc',
        'luas_desc',
        'stok_desc',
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

    const urlChapter =
        urlParams.get('chapter') || urlParams.get('chapter_pasar_id');
    const selectedChapterId = urlChapter || 'all';

    const setSelectedChapterId = (chapterId: string) => {
        setUrlParams({
            chapter: chapterId === 'all' ? null : chapterId,
            chapter_pasar_id: null,
            page: null,
        });
    };

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingKecamatan, setEditingKecamatan] = useState<Kecamatan | null>(
        null,
    );
    const [previousDetail, setPreviousDetail] = useState<Kecamatan | null>(
        null,
    );

    const [detailKecamatan, setDetailKecamatan] = useState<Kecamatan | null>(
        () => {
            if (!urlId) {
                return null;
            }

            return kecamatans.find((k) => k.id === urlId) || null;
        },
    );

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = kecamatans.find((k) => k.id === urlId);

            if (found) {
                setDetailKecamatan(found);
            }
        }
    }

    const [deletingKecamatan, setDeletingKecamatan] =
        useState<Kecamatan | null>(null);

    /**
     * Penyaring chapter bekerja dari dua nama parameter: `chapter` yang ditulis
     * pemilih di baris alat, dan `chapter_pasar_id` peninggalan tautan lama yang
     * tidak punya kontrol. Chip menutup yang kedua, sekaligus memberi jalan
     * keluarnya.
     */
    const chipsSaring: PenyaringAktif[] = useMemo(
        () =>
            penyaringUrlTanpaKontrol(urlParams, ['chapter'], (kunci, nilai) =>
                kunci === 'chapter_pasar_id'
                    ? (chapters.find((c) => c.id === nilai)?.nama ?? null)
                    : null,
            ).map((saring) => ({
                kunci: saring.kunci,
                label: saring.label,
                nilai: saring.nilaiTampil,
                onLepas: () =>
                    setUrlParams({ [saring.kunci]: null, page: null }),
            })),
        [urlParams, chapters, setUrlParams],
    );

    const handleDelete = (kec: Kecamatan) => {
        setDeletingKecamatan(kec);
    };

    // Filter and sort kecamatans secara kaya
    const filteredKecamatan = useMemo(() => {
        let list = kecamatans;

        // 1. Filter Chapter
        if (selectedChapterId !== 'all') {
            list = list.filter((k) => k.chapter_pasar_id === selectedChapterId);
        }

        // 2. Filter Search Query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((k) => {
                const matchName = k.nama.toLowerCase().includes(q);
                const matchChapter = (k.chapter_pasar?.nama || '')
                    .toLowerCase()
                    .includes(q);

                return matchName || matchChapter;
            });
        }

        // 3. Sorting
        const sorted = [...list];

        switch (sortBy) {
            case 'nama_asc':
                sorted.sort((a, b) => a.nama.localeCompare(b.nama));
                break;
            case 'nama_desc':
                sorted.sort((a, b) => b.nama.localeCompare(a.nama));
                break;
            case 'petak_desc':
                sorted.sort(
                    (a, b) => (b.total_lahan ?? 0) - (a.total_lahan ?? 0),
                );
                break;
            case 'luas_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_luas_lahan ?? 0) - (a.total_luas_lahan ?? 0),
                );
                break;
            case 'stok_desc':
                sorted.sort(
                    (a, b) => (b.total_stok ?? 0) - (a.total_stok ?? 0),
                );
                break;
            case 'status_pending':
                sorted.sort(
                    (a, b) => (b.pending_count ?? 0) - (a.pending_count ?? 0),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(kecamatans, sorted, urlId);
    }, [kecamatans, selectedChapterId, searchQuery, sortBy, urlId]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Kecamatan',
            'Induk Chapter',
            'Petani Mitra',
            'Lahan',
            'Luas Lahan (m²)',
            'Stok Siap Panen (Ton)',
            'Status',
        ];
        const rows = filteredKecamatan.map((item) => {
            const hasPending = (item.pending_count ?? 0) > 0;
            const statusLabel =
                item.status_label ||
                (hasPending
                    ? `${item.pending_count} Belum Verifikasi`
                    : 'Normal');
            const chapterNama = item.chapter_pasar?.nama
                ? item.chapter_pasar.nama.startsWith('Chapter')
                    ? item.chapter_pasar.nama
                    : `Chapter ${item.chapter_pasar.nama}`
                : '-';

            return [
                item.id,
                formatKecamatan(item.nama),
                chapterNama,
                item.total_petani || 0,
                item.total_lahan || 0,
                `${Number(item.total_luas_lahan ?? 0).toLocaleString('id-ID')} m²`,
                `${Number(item.total_stok ?? 0).toLocaleString('id-ID')} Ton`,
                statusLabel,
            ];
        });
        exportToCsv('data_kecamatan', headers, rows);
    };

    // Columns untuk mode Tabel Data
    const columns: TableColumn<Kecamatan>[] = [
        {
            key: 'nama',
            label: 'Kecamatan',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <Building className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {formatKecamatan(item.nama)}
                        </p>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                            {item.created_at ? `Sejak ${item.created_at}` : '-'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'chapter',
            label: 'Induk Chapter',
            width: '22%',
            render: (item) => {
                const chapterName = item.chapter_pasar?.nama;

                if (!chapterName) {
                    return (
                        <span className="text-xs text-muted-foreground">
                            Tanpa Induk
                        </span>
                    );
                }

                return (
                    <div className="min-w-0">
                        <span className="block truncate font-medium text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.CHAPTER}
                                id={item.chapter_pasar_id}
                                nama={chapterName}
                            >
                                {chapterName.startsWith('Chapter')
                                    ? chapterName
                                    : `Chapter ${chapterName}`}
                            </EntityLink>
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'aset',
            label: 'Petani & Lahan',
            width: '20%',
            render: (item) => (
                <div className="flex flex-col gap-0.5 py-1 tabular-nums">
                    <span className="text-xs font-semibold text-foreground">
                        {item.total_petani || 0} Petani
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                        {item.total_lahan || 0} Petak •{' '}
                        {Number(item.total_luas_lahan ?? 0).toLocaleString(
                            'id-ID',
                        )}{' '}
                        m²
                    </span>
                </div>
            ),
        },
        {
            key: 'stok',
            label: 'Stok',
            width: '12%',
            render: (item) => (
                <div className="flex flex-col py-1 whitespace-nowrap tabular-nums">
                    <span className="text-xs font-bold text-foreground">
                        {Number(item.total_stok ?? 0).toLocaleString('id-ID')}{' '}
                        Ton
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                        Siap Panen
                    </span>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            width: '18%',
            render: (item) => {
                const pendingCount = item.pending_count ?? 0;
                const hasPending = pendingCount > 0;

                if (hasPending) {
                    return (
                        <div className="flex items-center py-1">
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground">
                                <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                                <span>
                                    {item.status_label ||
                                        `${pendingCount} Belum Verifikasi`}
                                </span>
                            </span>
                        </div>
                    );
                }

                return (
                    <div className="flex items-center py-1">
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-success-border bg-status-success px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-success-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-success-foreground" />
                            <span>Normal</span>
                        </span>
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
                        onClick={() => setDetailKecamatan(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Kecamatan"
                        aria-label="Lihat Rincian Kecamatan"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setPreviousDetail(null);
                            setEditingKecamatan(item);
                            setIsCreateOpen(true);
                        }}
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
                        title="Ubah Kecamatan"
                        aria-label="Ubah Kecamatan"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Kecamatan"
                        aria-label="Hapus Kecamatan"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const itemsPerPage = 8;
    const totalItems = filteredKecamatan.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedKecamatan = useMemo(
        () => filteredKecamatan.slice(startIndex, startIndex + itemsPerPage),
        [filteredKecamatan, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredKecamatan.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {kecamatans.length === 0
                            ? 'Belum ada kecamatan terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedKecamatan.map((kec, index) => (
                        <KecamatanCard
                            key={kec.id}
                            kecamatan={kec}
                            index={startIndex + index}
                            highlightEdit={highlightEdit}
                            onViewDetail={(k) => setDetailKecamatan(k)}
                            onEdit={(k) => {
                                setPreviousDetail(null);
                                setEditingKecamatan(k);
                                setIsCreateOpen(true);
                            }}
                            onDelete={(k) => handleDelete(k)}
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
        <DashboardLayout master={{ chapters, kecamatans }}>
            <Head title="Data Kecamatan - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Kecamatan
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar kecamatan dan ketersediaan jenis produk di
                            Banyumas.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Kecamatan</span>
                    </Button>
                </div>

                {/* 2. Bento Grid 4 Kartu Metrik Simetris (Desktop Only) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Kecamatan"
                        value={stats?.total_kecamatans ?? kecamatans.length}
                        unit="Kecamatan"
                        icon={Building}
                    />
                    <StatCard
                        title="Chapter Pasar"
                        value={stats?.total_chapters ?? chapters.length}
                        unit="Chapter"
                        icon={Store}
                        href="/dashboard/chapter-pasar"
                    />
                    <StatCard
                        title="Petak Lahan"
                        value={
                            stats?.total_lahan ??
                            kecamatans.reduce(
                                (acc, k) => acc + (k.total_lahan || 0),
                                0,
                            )
                        }
                        unit="Petak"
                        icon={Trees}
                        href="/dashboard/lahan"
                    />
                    <StatCard
                        title="Belum Verifikasi"
                        value={
                            stats?.total_pendings ??
                            kecamatans.reduce(
                                (acc, k) => acc + (k.pending_count || 0),
                                0,
                            )
                        }
                        unit="Petak Lahan"
                        icon={Clock}
                        href="/dashboard/lahan?tab=Belum%20Verifikasi"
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
                                placeholder="Cari kecamatan..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Chapter Filter Select */}
                        <SearchableSelect
                            value={selectedChapterId}
                            onChange={setSelectedChapterId}
                            options={[
                                { value: 'all', label: 'Semua Chapter' },
                                ...chapters.map((c) => ({
                                    value: c.id,
                                    label: c.nama.startsWith('Chapter')
                                        ? c.nama
                                        : `Chapter ${c.nama}`,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 xl:w-40"
                            placeholder="Semua Chapter"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A–Z)' },
                                { value: 'nama_desc', label: 'Nama (Z–A)' },
                                {
                                    value: 'petak_desc',
                                    label: 'Petak Terbanyak',
                                },
                                { value: 'luas_desc', label: 'Luas Terbesar' },
                                { value: 'stok_desc', label: 'Stok Terbanyak' },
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

                        {/* Dual-Mode Toggle (Grid vs Table) */}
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
                    searchPlaceholder="Cari kecamatan..."
                    filters={[
                        {
                            id: 'chapter',
                            label: 'Chapter Pasar',
                            value: selectedChapterId,
                            onChange: setSelectedChapterId,
                            options: [
                                { value: 'all', label: 'Semua Chapter' },
                                ...chapters.map((c) => ({
                                    value: c.id,
                                    label: c.nama.startsWith('Chapter')
                                        ? c.nama
                                        : `Chapter ${c.nama}`,
                                })),
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A–Z)' },
                        { value: 'nama_desc', label: 'Nama (Z–A)' },
                        {
                            value: 'petak_desc',
                            label: 'Petak Terbanyak',
                        },
                        { value: 'luas_desc', label: 'Luas Terbesar' },
                        { value: 'stok_desc', label: 'Stok Terbanyak' },
                        {
                            value: 'status_pending',
                            label: 'Prioritas Verifikasi',
                        },
                    ]}
                    onReset={() => {
                        setSelectedChapterId('all');
                        setSortBy('nama_asc');
                    }}
                />

                <ActiveFilterChips saring={chipsSaring} />

                <FocusTargetNotice urlId={urlId} sumber={kecamatans} />

                {/* 3. Main Presentation: Dual-Mode on Desktop, Always Grid on Mobile */}
                {viewMode === 'table' ? (
                    <>
                        <div className="hidden md:block">
                            <DataTable
                                columns={columns}
                                data={filteredKecamatan}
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

            {/* Modal Drawer Tambah / Edit Kecamatan */}
            <KecamatanDrawer
                isOpen={isCreateOpen || Boolean(editingKecamatan)}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditingKecamatan(null);
                    setPreviousDetail(null);
                }}
                onBack={
                    previousDetail
                        ? () => {
                              const prev = previousDetail;
                              setIsCreateOpen(false);
                              setEditingKecamatan(null);
                              setPreviousDetail(null);
                              setDetailKecamatan(prev);
                          }
                        : undefined
                }
                kecamatan={editingKecamatan}
                chapters={chapters}
            />

            {/* Modal Popup Konfirmasi Hapus Data */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingKecamatan)}
                onClose={() => setDeletingKecamatan(null)}
                onConfirm={() => {
                    if (deletingKecamatan) {
                        router.delete(destroy.url(deletingKecamatan.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingKecamatan(null),
                        });
                    }
                }}
                title="Hapus Data Kecamatan"
                itemName={
                    deletingKecamatan
                        ? formatKecamatan(deletingKecamatan.nama)
                        : ''
                }
                itemType="kecamatan"
            />

            {/* Slide-out Drawer Detail Kecamatan */}
            <KecamatanDetailDrawer
                detailKecamatan={detailKecamatan}
                onClose={() => setDetailKecamatan(null)}
                onEdit={(target) => {
                    setPreviousDetail(target);
                    setDetailKecamatan(null);
                    setEditingKecamatan(target);
                    setIsCreateOpen(true);
                }}
                onDelete={(target) => {
                    setDetailKecamatan(null);
                    setDeletingKecamatan(target);
                }}
            />
        </DashboardLayout>
    );
}
