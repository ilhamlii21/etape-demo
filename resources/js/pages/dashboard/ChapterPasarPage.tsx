import { Head, router } from '@inertiajs/react';
import {
    Plus,
    Edit2,
    Trash2,
    Eye,
    Search,
    Users,
    Download,
    Building,
    MapPin,
    Store,
    Clock,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { ChapterPasarCard } from '@/components/dashboard/chapter-pasar-card';
import { ChapterPasarDetailDrawer } from '@/components/dashboard/chapter-pasar-detail-drawer';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { ChapterPasarDrawer } from '@/components/dashboard/forms/chapter-pasar-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/chapter-pasar';
import type { ChapterPasar, Kecamatan, User } from '@/types/dashboard';

interface ChapterPasarPageProps {
    chapters: ChapterPasar[];
    kecamatans: Kecamatan[];
    admins: User[];
    stats?: {
        total_chapters?: number;
        total_kecamatans?: number;
        total_petanis?: number;
        total_pendings?: number;
        total_lahan?: number;
        total_luas_m2?: number;
        total_stok_ton?: number;
    };
}

export default function ChapterPasarPage({
    chapters = [],
    kecamatans = [],
    admins = [],
    stats,
}: ChapterPasarPageProps) {
    // Sinkronisasi deeplink URL (id, search, sort, status, page)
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
        'petani_desc',
        'stok_desc',
        'luas_desc',
        'kecamatan_desc',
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

    const statusSah = ['all', 'pending', 'normal', 'unassigned'];
    const urlStatus = urlParams.get('status');
    const statusFilter =
        urlStatus && statusSah.includes(urlStatus) ? urlStatus : 'all';

    const setStatusFilter = (status: string) => {
        setUrlParams({
            status: status === 'all' ? null : status,
            page: null,
        });
    };

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingChapter, setEditingChapter] = useState<ChapterPasar | null>(
        null,
    );
    const [previousDetail, setPreviousDetail] = useState<ChapterPasar | null>(
        null,
    );
    const [deletingChapter, setDeletingChapter] = useState<ChapterPasar | null>(
        null,
    );

    const [detailChapter, setDetailChapter] = useState<ChapterPasar | null>(
        () => {
            if (!urlId) {
                return null;
            }

            return chapters.find((c) => c.id === urlId) || null;
        },
    );

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = chapters.find((c) => c.id === urlId);

            if (found) {
                setDetailChapter(found);
            }
        }
    }

    const handleDelete = (chapter: ChapterPasar) => {
        setDeletingChapter(chapter);
    };

    // Filter and sort chapters secara kaya
    const filteredChapters = useMemo(() => {
        let list = chapters;

        // 1. Filter Pencarian
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();

            list = list.filter((c) => {
                const matchName = c.nama.toLowerCase().includes(q);
                const matchAdmin = (c.admin_penanggung_jawab?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchKec = (c.kecamatan || []).some((k) =>
                    k.nama.toLowerCase().includes(q),
                );

                return matchName || matchAdmin || matchKec;
            });
        }

        // 2. Filter Status Operasional
        if (statusFilter === 'unassigned') {
            list = list.filter((c) => !c.admin_penanggung_jawab);
        } else if (statusFilter === 'pending') {
            list = list.filter(
                (c) =>
                    (c.pending_count ?? 0) > 0 || c.status === 'perlu_review',
            );
        } else if (statusFilter === 'normal') {
            list = list.filter(
                (c) =>
                    (c.pending_count ?? 0) === 0 && c.status !== 'perlu_review',
            );
        }

        // 3. Sorting Multi-Kriteria
        const sorted = [...list];

        switch (sortBy) {
            case 'nama_asc':
                sorted.sort((a, b) => a.nama.localeCompare(b.nama));
                break;
            case 'nama_desc':
                sorted.sort((a, b) => b.nama.localeCompare(a.nama));
                break;
            case 'petani_desc':
                sorted.sort(
                    (a, b) => (b.total_petani ?? 0) - (a.total_petani ?? 0),
                );
                break;
            case 'stok_desc':
                sorted.sort(
                    (a, b) => (b.total_stok_ton ?? 0) - (a.total_stok_ton ?? 0),
                );
                break;
            case 'luas_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_luas_lahan ?? 0) - (a.total_luas_lahan ?? 0),
                );
                break;
            case 'kecamatan_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_kecamatan ?? b.kecamatan?.length ?? 0) -
                        (a.total_kecamatan ?? a.kecamatan?.length ?? 0),
                );
                break;
            case 'status_pending':
                sorted.sort(
                    (a, b) => (b.pending_count ?? 0) - (a.pending_count ?? 0),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(chapters, sorted, urlId);
    }, [chapters, searchQuery, statusFilter, sortBy, urlId]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Chapter',
            'Kecamatan',
            'Penanggung Jawab',
            'Petani Mitra',
            'Lahan',
            'Luas Lahan (m²)',
            'Stok Siap Panen (Ton)',
            'Status',
        ];
        const rows = filteredChapters.map((item) => {
            const hasPending = (item.pending_count ?? 0) > 0;
            const statusLabel = hasPending
                ? `${item.pending_count} Perlu Verifikasi`
                : 'Normal';

            return [
                item.id,
                item.nama,
                (item.kecamatan || []).length,
                item.admin_penanggung_jawab?.nama || 'Belum ditugaskan',
                item.total_petani || 0,
                item.total_lahan || 0,
                `${Number(item.total_luas_lahan || 0).toLocaleString('id-ID')} m²`,
                `${item.total_stok_ton || 0} Ton`,
                statusLabel,
            ];
        });
        exportToCsv('data_chapter_pasar', headers, rows);
    };

    // Kolom untuk mode Tabel
    const columns: TableColumn<ChapterPasar>[] = [
        {
            key: 'nama',
            label: 'Chapter',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        <Building className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {item.nama}
                        </p>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                            {item.created_at ? `Sejak ${item.created_at}` : '-'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'admin',
            label: 'Penanggung Jawab',
            width: '22%',
            render: (item) => (
                <div className="min-w-0 py-1">
                    {item.admin_penanggung_jawab ? (
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.ADMIN}
                                    id={item.admin_penanggung_jawab.id}
                                    nama={item.admin_penanggung_jawab.nama}
                                >
                                    {item.admin_penanggung_jawab.nama}
                                </EntityLink>
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                                {item.admin_penanggung_jawab.email}
                            </p>
                        </div>
                    ) : (
                        <span className="inline-flex items-center rounded-md border border-border/80 bg-muted/30 px-2 py-0.5 text-[11px] text-muted-foreground">
                            Belum ditugaskan
                        </span>
                    )}
                </div>
            ),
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
                        {Number(item.total_luas_lahan || 0).toLocaleString(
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
                        {item.total_stok_ton ?? 0} Ton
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
                const pending = item.pending_count ?? 0;

                if (pending > 0) {
                    return (
                        <div className="flex items-center py-1">
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground">
                                <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                                <span>{pending} Perlu Verifikasi</span>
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
                        onClick={() => setDetailChapter(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Chapter"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setPreviousDetail(null);
                            setEditingChapter(item);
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
                        title="Ubah Chapter"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Chapter"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const itemsPerPage = 8;
    const totalItems = filteredChapters.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedChapters = useMemo(
        () => filteredChapters.slice(startIndex, startIndex + itemsPerPage),
        [filteredChapters, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredChapters.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {chapters.length === 0
                            ? 'Belum ada chapter pasar terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedChapters.map((chapter, index) => (
                        <ChapterPasarCard
                            key={chapter.id}
                            chapter={chapter}
                            index={startIndex + index}
                            highlightEdit={highlightEdit}
                            onViewDetail={(c) => setDetailChapter(c)}
                            onEdit={(c) => {
                                setPreviousDetail(null);
                                setEditingChapter(c);
                            }}
                            onDelete={(c) => handleDelete(c)}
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
        <DashboardLayout master={{ chapters, kecamatans, admins }}>
            <Head title="Data Chapter Pasar - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Chapter Pasar
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar chapter pasar dan kecamatan binaan di
                            Banyumas.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Chapter</span>
                    </Button>
                </div>

                {/* 2. Bento Grid 4 Kartu Metrik Simetris (Desktop Only) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Chapter"
                        value={stats?.total_chapters ?? chapters.length}
                        unit="Chapter"
                        icon={Store}
                    />
                    <StatCard
                        title="Kecamatan"
                        value={stats?.total_kecamatans ?? kecamatans.length}
                        unit="Kecamatan"
                        icon={MapPin}
                        href="/dashboard/kecamatan"
                    />
                    <StatCard
                        title="Petani Mitra"
                        value={
                            stats?.total_petanis ??
                            chapters.reduce(
                                (acc, c) => acc + (c.total_petani || 0),
                                0,
                            )
                        }
                        unit="Petani"
                        icon={Users}
                        href="/dashboard/petani"
                    />
                    <StatCard
                        title="Perlu Verifikasi"
                        value={
                            stats?.total_pendings ??
                            chapters.reduce(
                                (acc, c) => acc + (c.pending_count || 0),
                                0,
                            )
                        }
                        unit="Pengajuan"
                        icon={Clock}
                        href="/dashboard/pelaporan?tab=Perlu%20Verifikasi"
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden items-center justify-between gap-2.5 md:flex">
                    <div className="flex min-w-0 items-center gap-2">
                        {/* Search Bar */}
                        <div className="relative flex h-8.5 w-44 items-center xl:w-52">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari chapter..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Status Operasional */}
                        <SearchableSelect
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={[
                                { value: 'all', label: 'Semua Status' },
                                {
                                    value: 'pending',
                                    label: 'Perlu Verifikasi',
                                },
                                { value: 'normal', label: 'Normal' },
                                {
                                    value: 'unassigned',
                                    label: 'Belum Ditugaskan',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 xl:w-40"
                            placeholder="Semua Status"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A–Z)' },
                                { value: 'nama_desc', label: 'Nama (Z–A)' },
                                {
                                    value: 'status_pending',
                                    label: 'Prioritas Verifikasi',
                                },
                                {
                                    value: 'petani_desc',
                                    label: 'Mitra Terbanyak',
                                },
                                { value: 'stok_desc', label: 'Stok Terbanyak' },
                                { value: 'luas_desc', label: 'Luas Terbesar' },
                                {
                                    value: 'kecamatan_desc',
                                    label: 'Kecamatan Terbanyak',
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

                        {/* View Mode Toggle (Grid vs Table) */}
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
                    searchPlaceholder="Cari chapter..."
                    filters={[
                        {
                            id: 'status',
                            label: 'Status Operasional',
                            value: statusFilter,
                            onChange: setStatusFilter,
                            options: [
                                { value: 'all', label: 'Semua Status' },
                                {
                                    value: 'pending',
                                    label: 'Perlu Verifikasi',
                                },
                                { value: 'normal', label: 'Normal' },
                                {
                                    value: 'unassigned',
                                    label: 'Belum Ditugaskan',
                                },
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A–Z)' },
                        { value: 'nama_desc', label: 'Nama (Z–A)' },
                        {
                            value: 'status_pending',
                            label: 'Prioritas Verifikasi',
                        },
                        {
                            value: 'petani_desc',
                            label: 'Mitra Terbanyak',
                        },
                        { value: 'stok_desc', label: 'Stok Terbanyak' },
                        { value: 'luas_desc', label: 'Luas Terbesar' },
                        {
                            value: 'kecamatan_desc',
                            label: 'Kecamatan Terbanyak',
                        },
                    ]}
                    onReset={() => {
                        setStatusFilter('all');
                        setSortBy('nama_asc');
                    }}
                />

                <FocusTargetNotice urlId={urlId} sumber={chapters} />

                {/* 3. Main Presentation: Dual-Mode on Desktop, Always Grid on Mobile */}
                {viewMode === 'table' ? (
                    <>
                        <div className="hidden md:block">
                            <DataTable
                                columns={columns}
                                data={filteredChapters}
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

            {/* Modal Drawer Tambah & Edit Chapter */}
            <ChapterPasarDrawer
                isOpen={isCreateOpen || Boolean(editingChapter)}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditingChapter(null);
                    setPreviousDetail(null);
                }}
                onBack={
                    previousDetail
                        ? () => {
                              const prev = previousDetail;
                              setIsCreateOpen(false);
                              setEditingChapter(null);
                              setPreviousDetail(null);
                              setDetailChapter(prev);
                          }
                        : undefined
                }
                chapter={editingChapter}
                kecamatans={kecamatans}
                admins={admins}
            />

            {/* Slide-out Drawer Detail Chapter */}
            <ChapterPasarDetailDrawer
                detailChapter={detailChapter}
                onClose={() => setDetailChapter(null)}
                onEdit={(target) => {
                    setPreviousDetail(target);
                    setDetailChapter(null);
                    setEditingChapter(target);
                    setIsCreateOpen(true);
                }}
                onDelete={(target) => {
                    setDetailChapter(null);
                    setDeletingChapter(target);
                }}
            />

            {/* Modal Popup Konfirmasi Hapus Chapter */}
            <DeleteConfirmationModal
                isOpen={!!deletingChapter}
                onClose={() => setDeletingChapter(null)}
                onConfirm={() => {
                    if (deletingChapter) {
                        router.delete(destroy.url(deletingChapter.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingChapter(null),
                        });
                    }
                }}
                title="Hapus Chapter Pasar"
                description="Apakah Anda yakin ingin menghapus Chapter Pasar ini dari sistem? Seluruh relasi data kecamatan dan petani mitra di bawahnya akan terpengaruh."
                itemName={
                    deletingChapter
                        ? deletingChapter.nama.startsWith('Chapter')
                            ? deletingChapter.nama
                            : `Chapter ${deletingChapter.nama}`
                        : ''
                }
                itemType="chapter pasar"
            />
        </DashboardLayout>
    );
}
