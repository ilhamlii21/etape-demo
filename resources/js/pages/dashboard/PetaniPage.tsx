import { Head, router, usePage } from '@inertiajs/react';
import {
    Plus,
    Edit2,
    Trash2,
    MapPin,
    Users,
    Search,
    Download,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { PetaniDrawer } from '@/components/dashboard/forms/petani-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { bulkSequential } from '@/lib/bulk-actions';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/petani';
import type { User, ChapterPasar } from '@/types/dashboard';

interface PetaniPageProps {
    petanis: User[];
    chapters: ChapterPasar[];
}

export default function PetaniPage({
    petanis = [],
    chapters = [],
}: PetaniPageProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const isAdminChapter = authUser?.role === 'admin_chapter';

    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
    } = useDashboardParams();

    const [selectedChapterId, setSelectedChapterId] = useState('all');
    const [sortBy, setSortBy] = useState('nama_asc');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingPetani, setEditingPetani] = useState<User | null>(null);
    const [deletingPetani, setDeletingPetani] = useState<User | null>(null);
    const [bulkDeleteIds, setBulkDeleteIds] = useState<string[]>([]);

    const filteredPetanis = useMemo(() => {
        let list = petanis;

        if (isAdminChapter && authUser?.chapter_pasar_id) {
            list = list.filter(
                (p) => p.chapter_pasar_id === authUser.chapter_pasar_id,
            );
        } else if (selectedChapterId !== 'all') {
            list = list.filter((p) => p.chapter_pasar_id === selectedChapterId);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((p) => {
                const matchName = (p.nama || '').toLowerCase().includes(q);
                const matchEmail = (p.email || '').toLowerCase().includes(q);
                const matchChapter = (p.chapter_pasar?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchPoktan = (p.kelompok_tani || '')
                    .toLowerCase()
                    .includes(q);
                const matchId = p.id.toLowerCase().includes(q);

                return (
                    matchName ||
                    matchEmail ||
                    matchChapter ||
                    matchPoktan ||
                    matchId
                );
            });
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_asc':
                sorted.sort((a, b) =>
                    (a.nama || '').localeCompare(b.nama || ''),
                );
                break;
            case 'nama_desc':
                sorted.sort((a, b) =>
                    (b.nama || '').localeCompare(a.nama || ''),
                );
                break;
            case 'id_asc':
                sorted.sort((a, b) => a.id.localeCompare(b.id));
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(petanis, sorted, urlId);
    }, [
        petanis,
        isAdminChapter,
        authUser,
        selectedChapterId,
        searchQuery,
        sortBy,
        urlId,
    ]);

    /**
     * Admin chapter tidak memilih chapter: daftarnya memang sudah dibatasi ke
     * chapter sendiri. Tanpa chip ini, pemilih chapter yang absen di baris alat
     * terbaca sebagai data yang hilang, bukan sebagai lingkup.
     */
    const chipsLingkup: PenyaringAktif[] = useMemo(() => {
        if (!isAdminChapter || !authUser?.chapter_pasar_id) {
            return [];
        }

        const chapter = chapters.find(
            (c) => c.id === authUser.chapter_pasar_id,
        );

        return [
            {
                kunci: 'chapter-lingkup',
                label: 'Chapter',
                nilai: chapter?.nama ?? null,
            },
        ];
    }, [isAdminChapter, authUser, chapters]);

    const handleDelete = (petani: User) => {
        setDeletingPetani(petani);
    };

    const handleExport = () => {
        const headers = [
            'ID',
            'Nama Petani',
            'Email',
            'Afiliasi Chapter',
            'Kelompok Tani',
            'Peran',
        ];
        const rows = filteredPetanis.map((item) => [
            item.id,
            item.nama,
            item.email,
            item.chapter_pasar?.nama || 'Belum terafiliasi',
            item.kelompok_tani || 'Petani Mandiri',
            item.role || 'petani',
        ]);
        exportToCsv('data_petani', headers, rows);
    };

    const columns: TableColumn<User>[] = [
        {
            key: 'id',
            label: 'ID Petani',
            width: '16%',
            render: (item) => (
                <span className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                    PTN-{item.id.substring(0, 6).toUpperCase()}
                </span>
            ),
        },
        {
            key: 'nama',
            label: 'Nama Lengkap Petani',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                        {item.nama ? item.nama.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {item.nama}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                            {item.email}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            key: 'chapter',
            label: 'Afiliasi Chapter',
            width: '20%',
            render: (item) => (
                <div className="flex items-center gap-1.5 truncate text-xs text-foreground">
                    <MapPin className="size-3 shrink-0 text-primary" />
                    <span className="truncate">
                        <EntityLink
                            kind={ENTITY_KIND.CHAPTER}
                            id={item.chapter_pasar_id}
                            nama={item.chapter_pasar?.nama}
                        >
                            {item.chapter_pasar?.nama || '-'}
                        </EntityLink>
                    </span>
                </div>
            ),
        },
        {
            key: 'kelompok_tani',
            label: 'Kelompok Tani',
            width: '26%',
            render: (item) => {
                const poktanName = item.kelompok_tani?.trim();

                if (!poktanName) {
                    return (
                        <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            Petani Mandiri
                        </span>
                    );
                }

                return (
                    <div className="flex items-center gap-1.5 truncate">
                        <Users className="size-3 shrink-0 text-primary" />
                        <span className="truncate text-xs font-medium text-foreground">
                            {poktanName}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '10%',
            render: (item, index) => (
                <div className="flex items-center justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => setEditingPetani(item)}
                        style={
                            highlightEdit
                                ? {
                                      animation:
                                          'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                      animationDelay: `${Math.min(index * 65, 650)}ms`,
                                  }
                                : undefined
                        }
                        className="rounded-md p-1.5 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground"
                        title="Ubah Petani Mitra"
                    >
                        <Edit2 className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Petani"
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPetanis.map((petani, index) => {
                const poktan = petani.kelompok_tani?.trim();

                return (
                    <div
                        key={petani.id}
                        className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm ${
                            urlId === petani.id ? 'row-focus-flash' : ''
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                                    {petani.nama
                                        ? petani.nama.charAt(0).toUpperCase()
                                        : 'P'}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-bold text-foreground">
                                        {petani.nama}
                                    </h3>
                                    <p className="truncate text-[11px] text-muted-foreground">
                                        {petani.email}
                                    </p>
                                </div>
                            </div>
                            <span className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                                PTN-{petani.id.substring(0, 6).toUpperCase()}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                            <div>
                                <span className="text-[10px] font-semibold">
                                    Afiliasi Chapter
                                </span>
                                <p className="truncate font-medium text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={petani.chapter_pasar_id}
                                        nama={petani.chapter_pasar?.nama}
                                    >
                                        {petani.chapter_pasar?.nama || '-'}
                                    </EntityLink>
                                </p>
                            </div>
                            <div>
                                <span className="text-[10px] font-semibold">
                                    Kelompok Tani
                                </span>
                                <p className="truncate font-medium text-foreground">
                                    {poktan || 'Petani Mandiri'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-2">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingPetani(petani)}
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
                                title="Ubah Petani Mitra"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDelete(petani)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                title="Hapus Petani"
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return (
        <DashboardLayout master={{ chapters, petanis }}>
            <Head title="Data Petani Mitra - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Petani Mitra
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar akun petani mitra dan kelompok tani binaan.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Petani</span>
                    </Button>
                </div>

                {/* 2. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex h-8.5 w-52 items-center sm:w-64">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari ID, nama petani, atau email..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {!isAdminChapter && (
                            <SearchableSelect
                                value={selectedChapterId}
                                onChange={setSelectedChapterId}
                                options={[
                                    { value: 'all', label: 'Semua Chapter' },
                                    ...chapters.map((c) => ({
                                        value: c.id,
                                        label: c.nama,
                                    })),
                                ]}
                                size="sm"
                                clearable={false}
                                className="w-40 sm:w-44"
                                placeholder="Semua Chapter"
                            />
                        )}

                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A-Z)' },
                                { value: 'nama_desc', label: 'Nama (Z-A)' },
                                { value: 'id_asc', label: 'ID Terlama' },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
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
                    searchPlaceholder="Cari ID, nama petani, atau email..."
                    filters={
                        !isAdminChapter
                            ? [
                                  {
                                      id: 'chapter',
                                      label: 'Chapter Pasar',
                                      value: selectedChapterId,
                                      onChange: setSelectedChapterId,
                                      options: [
                                          {
                                              value: 'all',
                                              label: 'Semua Chapter',
                                          },
                                          ...chapters.map((c) => ({
                                              value: c.id,
                                              label: c.nama,
                                          })),
                                      ],
                                  },
                              ]
                            : []
                    }
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A-Z)' },
                        { value: 'nama_desc', label: 'Nama (Z-A)' },
                        { value: 'id_asc', label: 'ID Terlama' },
                    ]}
                    onReset={() => {
                        setSelectedChapterId('all');
                        setSortBy('nama_asc');
                    }}
                />

                {/* 3. Main Data Presentation: Table vs Grid on Desktop, Always Grid on Mobile */}
                <div className="flex flex-col gap-3">
                    <ActiveFilterChips lingkup={chipsLingkup} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    enableSelection
                                    onBulkDelete={(ids) =>
                                        setBulkDeleteIds(ids.map(String))
                                    }
                                    data={filteredPetanis}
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

            {/* Modal Drawer Tambah / Edit Petani */}
            <PetaniDrawer
                isOpen={isCreateOpen || !!editingPetani}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditingPetani(null);
                }}
                petani={editingPetani}
                chapters={chapters}
            />

            {/* Modal Popup Konfirmasi Hapus Petani */}
            {/* Modal Popup Konfirmasi Hapus Massal (Bab 4A DESIGN.md) */}
            <DeleteConfirmationModal
                isOpen={bulkDeleteIds.length > 0}
                onClose={() => setBulkDeleteIds([])}
                onConfirm={() =>
                    // Ditunggu sampai seluruh antrean selesai supaya tombol
                    // konfirmasi terkunci dan tidak terpicu dua kali.
                    new Promise<void>((resolve) =>
                        bulkSequential(
                            'delete',
                            bulkDeleteIds.map((id) => destroy.url(id)),
                            () => {
                                setBulkDeleteIds([]);
                                resolve();
                            },
                        ),
                    )
                }
                title="Hapus Petani Mitra Terpilih"
                itemType="petani mitra"
                itemCount={bulkDeleteIds.length}
                confirmText="Hapus Semua"
            />

            <DeleteConfirmationModal
                isOpen={Boolean(deletingPetani)}
                onClose={() => setDeletingPetani(null)}
                onConfirm={() => {
                    if (deletingPetani) {
                        router.delete(destroy.url(deletingPetani.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingPetani(null),
                        });
                    }
                }}
                title="Hapus Data Petani"
                itemName={deletingPetani?.nama}
                itemType="petani mitra"
            />
        </DashboardLayout>
    );
}
