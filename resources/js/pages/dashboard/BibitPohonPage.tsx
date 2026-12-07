import { Head, router, usePage } from '@inertiajs/react';
import {
    TreeDeciduous,
    Plus,
    Edit2,
    Trash2,
    Search,
    Download,
    Eye,
    Ruler,
    Clock,
    CheckCircle2,
    Package,
} from 'lucide-react';
import React, { useState, useTransition } from 'react';
import { BibitPohonCard } from '@/components/dashboard/bibit-pohon-card';
import { BibitPohonDetailDrawer } from '@/components/dashboard/bibit-pohon-detail-drawer';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { BibitPohonDrawer } from '@/components/dashboard/forms/bibit-pohon-drawer';
import { LaporanBibitDrawer } from '@/components/dashboard/forms/laporan-bibit-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
    LABEL_METODE_PERBANYAKAN,
    labelStatusBibit,
    varianBadgeStatusVerifikasi,
    APP_ROUTES,
    USER_ROLES,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { cleanKecamatan, withFocusRow } from '@/lib/utils';
import { destroy as destroyBibit } from '@/routes/bibit-pohon';
import type { BibitPohon, BibitPohonPageProps, User } from '@/types/dashboard';

const TAB_STATUS = ['Semua', 'Disetujui', 'Diajukan', 'Ditolak'];

const SORT_OPTIONS = [
    { value: 'nama_asc', label: 'Bibit Pohon (A-Z)' },
    { value: 'tinggi_desc', label: 'Tinggi Tertinggi' },
    { value: 'umur_desc', label: 'Umur Terlama' },
    { value: 'stok_desc', label: 'Stok Terbanyak' },
    { value: 'stok_asc', label: 'Stok Tersedikit' },
];

export default function BibitPohonPage({
    bibitPohons,
    lahans = [],
    jenisProduks = [],
    stats,
    filters,
}: BibitPohonPageProps) {
    const page = usePage();
    const authUser = page.props.auth?.user as User | undefined;
    const isPetani = authUser?.role === USER_ROLES.PETANI;
    const canManageBibit = Boolean(
        authUser?.role &&
        ['super_admin', 'admin_pusat', 'admin_chapter'].includes(authUser.role),
    );
    const canDeleteBibit = Boolean(
        authUser?.role &&
        ['super_admin', 'admin_pusat'].includes(authUser.role),
    );

    const { urlId, viewMode, setViewMode, highlightEdit, tableParams } =
        useDashboardParams();

    const [searchLocal, setSearchLocal] = useState(filters?.search || '');
    const [, startTransition] = useTransition();

    // Drawer state
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingBibit, setEditingBibit] = useState<BibitPohon | null>(null);
    const [deletingBibit, setDeletingBibit] = useState<BibitPohon | null>(null);
    const [isLaporanBibitOpen, setIsLaporanBibitOpen] = useState(false);
    const [selectedBibitIdForForm, setSelectedBibitIdForForm] = useState('');

    const bibitList = bibitPohons?.data || [];

    const [detailBibit, setDetailBibit] = useState<BibitPohon | null>(() => {
        if (!urlId) {
            return null;
        }

        return bibitList.find((b) => b.id === urlId) || null;
    });

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = bibitList.find((b) => b.id === urlId);

            if (found) {
                setDetailBibit(found);
            }
        }
    }

    const applyFilters = (newFilters: Record<string, string | undefined>) => {
        const queryParams: Record<string, string | undefined> = {
            tab: filters?.tab || undefined,
            search: searchLocal.trim() || undefined,
            sort: filters?.sort || undefined,
            ...newFilters,
        };

        // Bersihkan parameter undefined atau 'Semua'
        if (queryParams.tab === 'Semua') {
            delete queryParams.tab;
        }

        startTransition(() => {
            router.get(APP_ROUTES.DASHBOARD_BIBIT_POHON, queryParams, {
                preserveState: true,
                preserveScroll: true,
            });
        });
    };

    const handleTabChange = (tab: string) => {
        applyFilters({ tab: tab === 'Semua' ? undefined : tab });
    };

    const handleSortChange = (sort: string) => {
        applyFilters({ sort });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search: searchLocal.trim() || undefined });
    };

    const handleExport = () => {
        const queryParams = new URLSearchParams();

        if (filters?.tab && filters.tab !== 'Semua') {
            queryParams.set('tab', filters.tab);
        }

        if (filters?.search) {
            queryParams.set('search', filters.search);
        }

        if (filters?.sort) {
            queryParams.set('sort', filters.sort);
        }

        const exportUrl = `${APP_ROUTES.DASHBOARD_BIBIT_POHON_EXPORT}?${queryParams.toString()}`;
        window.open(exportUrl, '_blank');
    };

    const activeTab = filters?.tab
        ? filters.tab.charAt(0).toUpperCase() + filters.tab.slice(1)
        : 'Semua';
    const activeSort = filters?.sort || 'nama_asc';

    const columnsBibit: TableColumn<BibitPohon>[] = [
        {
            key: 'nama_jenis',
            label: 'Bibit Pohon',
            width: '28%',
            render: (item) => {
                const metode = item.jenis_produk?.metode_perbanyakan
                    ? LABEL_METODE_PERBANYAKAN[
                          item.jenis_produk.metode_perbanyakan
                      ]
                    : null;

                return (
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/50 text-primary">
                            <TreeDeciduous className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                                {item.nama_jenis}
                            </p>
                            <span className="text-[11px] text-muted-foreground">
                                {item.jenis_produk?.nama_jenis || 'Perkebunan'}
                                {metode ? ` • ${metode}` : ''}
                            </span>
                        </div>
                    </div>
                );
            },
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
            key: 'tinggi',
            label: 'Tinggi',
            width: '10%',
            align: 'right',
            render: (item) => (
                <span className="font-semibold text-foreground tabular-nums">
                    {item.tinggi_bibit_cm ?? 0} cm
                </span>
            ),
        },
        {
            key: 'umur',
            label: 'Umur',
            width: '8%',
            align: 'right',
            render: (item) => (
                <span className="text-muted-foreground tabular-nums">
                    {item.umur_bulan ?? 0} Bln
                </span>
            ),
        },
        {
            key: 'stok',
            label: 'Stok',
            width: '10%',
            align: 'right',
            render: (item) => (
                <span className="font-semibold text-foreground tabular-nums">
                    {(item.stok_bibit ?? 0).toLocaleString('id-ID')} Btg
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            width: '10%',
            align: 'center',
            render: (item) => (
                <Badge
                    variant={varianBadgeStatusVerifikasi(item.status)}
                    className="shrink-0"
                >
                    {labelStatusBibit(item.status)}
                </Badge>
            ),
        },
        {
            key: 'aksi',
            label: 'Aksi',
            width: '10%',
            align: 'right',
            render: (item, idx) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailBibit(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Bibit Pohon"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    {!isPetani && canManageBibit && (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingBibit(item)}
                            style={
                                highlightEdit
                                    ? {
                                          animation:
                                              'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                          animationDelay: `${Math.min(idx * 65, 650)}ms`,
                                      }
                                    : undefined
                            }
                            className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                            title="Ubah Bibit Pohon"
                        >
                            <Edit2 className="size-3.5" />
                        </Button>
                    )}
                    {canDeleteBibit && (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeletingBibit(item)}
                            className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                            title="Hapus Bibit Pohon"
                        >
                            <Trash2 className="size-3.5" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const displayBibits = withFocusRow(bibitList, bibitList, urlId);

    return (
        <DashboardLayout>
            <Head title="Data Bibit Pohon - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Header Halaman & Aksi Utama */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Bibit Pohon
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Inventaris pembibitan pohon perkebunan, tinggi
                            bibit, dan progres persemaian.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setSelectedBibitIdForForm('');
                                setIsLaporanBibitOpen(true);
                            }}
                            className="hidden shrink-0 gap-1.5 md:inline-flex"
                        >
                            <TreeDeciduous className="size-3.5" />
                            <span>Catat Perkembangan</span>
                        </Button>

                        {canManageBibit && (
                            <Button
                                size="sm"
                                onClick={() => setIsCreateOpen(true)}
                                className="hidden shrink-0 gap-1.5 md:inline-flex"
                            >
                                <Plus className="size-3.5" />
                                <span>Tambah Bibit Pohon</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Focus Target Deep-link Notice */}
                {urlId && (
                    <FocusTargetNotice urlId={urlId} sumber={bibitList} />
                )}

                {/* 2. 4 Bento StatCards Simetris */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Stok Bibit"
                        value={(stats?.total_stok_bibit || 0).toLocaleString(
                            'id-ID',
                        )}
                        unit="Batang"
                        icon={Package}
                    />
                    <StatCard
                        title="Bibit Disetujui"
                        value={(stats?.bibit_disetujui || 0).toLocaleString(
                            'id-ID',
                        )}
                        unit="Bibit"
                        icon={CheckCircle2}
                        onClick={() => handleTabChange('Disetujui')}
                    />
                    <StatCard
                        title="Menunggu Persetujuan"
                        value={(stats?.diajukan || 0).toLocaleString('id-ID')}
                        unit="Pengajuan"
                        icon={Clock}
                        onClick={() => handleTabChange('Diajukan')}
                    />
                    <StatCard
                        title="Rata-rata Tinggi"
                        value={stats?.tinggi_rata_rata_cm || 0}
                        unit="cm"
                        icon={Ruler}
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
                                value={searchLocal}
                                onChange={(e) => setSearchLocal(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        applyFilters({
                                            search:
                                                searchLocal.trim() || undefined,
                                        });
                                    }
                                }}
                                placeholder="Cari bibit pohon atau lahan..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </form>

                        {/* Status Filter Dropdown */}
                        <SearchableSelect
                            value={activeTab}
                            onChange={handleTabChange}
                            options={TAB_STATUS.map((tab) => ({
                                value: tab,
                                label: tab === 'Semua' ? 'Semua Status' : tab,
                            }))}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Status"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={activeSort}
                            onChange={handleSortChange}
                            options={SORT_OPTIONS}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        {canManageBibit && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExport}
                                className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40"
                            >
                                <Download className="size-3.5 shrink-0 text-muted-foreground" />
                                <span>Ekspor CSV</span>
                            </Button>
                        )}

                        {/* View Mode Toggle */}
                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchLocal}
                    onSearchChange={(val) => {
                        setSearchLocal(val);
                    }}
                    searchPlaceholder="Cari bibit pohon atau lahan..."
                    filters={[
                        {
                            id: 'tab',
                            label: 'Status Verifikasi',
                            value: activeTab,
                            onChange: handleTabChange,
                            options: TAB_STATUS.map((tab) => ({
                                value: tab,
                                label: tab === 'Semua' ? 'Semua Status' : tab,
                            })),
                        },
                    ]}
                    sortBy={activeSort}
                    onSortChange={handleSortChange}
                    sortOptions={SORT_OPTIONS}
                    onReset={() => {
                        setSearchLocal('');
                        applyFilters({
                            tab: undefined,
                            search: undefined,
                            sort: undefined,
                        });
                    }}
                />

                {/* Konten Utama: Grid Cards atau Tabel */}
                {viewMode === 'grid' ? (
                    <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {displayBibits.map((item, idx) => (
                            <BibitPohonCard
                                key={item.id}
                                item={item}
                                index={idx}
                                isPetani={isPetani}
                                canDelete={canDeleteBibit}
                                highlightEdit={highlightEdit}
                                onViewDetail={(b) => setDetailBibit(b)}
                                onEdit={(b) => setEditingBibit(b)}
                                onDelete={(b) => setDeletingBibit(b)}
                            />
                        ))}
                        {displayBibits.length === 0 && (
                            <div className="col-span-full rounded-xl border border-dashed border-border/80 py-12 text-center text-xs text-muted-foreground">
                                Tidak ada data bibit pohon yang sesuai penyaring
                                aktif.
                            </div>
                        )}
                    </div>
                ) : (
                    <DataTable
                        data={displayBibits}
                        columns={columnsBibit}
                        emptyMessage="Tidak ada data bibit pohon."
                        hideSearch={true}
                        {...tableParams}
                    />
                )}

                {/* Server-side Pagination */}
                {bibitPohons && bibitPohons.last_page > 1 && (
                    <DataGridPagination
                        currentPage={bibitPohons.current_page}
                        totalPages={bibitPohons.last_page}
                        totalItems={bibitPohons.total}
                        startIndex={bibitPohons.from ? bibitPohons.from - 1 : 0}
                        endIndex={bibitPohons.to || 0}
                        onPageChange={(pageNumber) =>
                            applyFilters({ page: String(pageNumber) })
                        }
                    />
                )}
            </div>

            {/* Drawers & Modals */}
            <BibitPohonDetailDrawer
                detailBibit={detailBibit}
                isPetani={isPetani}
                canDelete={canDeleteBibit}
                onClose={() => setDetailBibit(null)}
                onEdit={(b) => {
                    setDetailBibit(null);
                    setEditingBibit(b);
                }}
                onDelete={(b) => {
                    setDetailBibit(null);
                    setDeletingBibit(b);
                }}
                onAjukanLaporan={(b) => {
                    setDetailBibit(null);
                    setSelectedBibitIdForForm(b.id);
                    setIsLaporanBibitOpen(true);
                }}
            />

            {canManageBibit && (
                <BibitPohonDrawer
                    isOpen={isCreateOpen || Boolean(editingBibit)}
                    onClose={() => {
                        setIsCreateOpen(false);
                        setEditingBibit(null);
                    }}
                    bibit={editingBibit}
                    lahans={lahans}
                    jenisProduks={jenisProduks}
                />
            )}

            <LaporanBibitDrawer
                isOpen={isLaporanBibitOpen}
                onClose={() => {
                    setIsLaporanBibitOpen(false);
                    setSelectedBibitIdForForm('');
                }}
                bibitPohons={bibitList}
                lahans={lahans}
                selectedBibitId={selectedBibitIdForForm}
            />

            {canDeleteBibit && (
                <DeleteConfirmationModal
                    isOpen={Boolean(deletingBibit)}
                    onClose={() => setDeletingBibit(null)}
                    onConfirm={() => {
                        if (!deletingBibit) {
                            return;
                        }

                        router.delete(destroyBibit.url(deletingBibit.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingBibit(null),
                        });
                    }}
                    title="Hapus Bibit Pohon"
                    description={`Apakah Anda yakin ingin menghapus catatan bibit pohon "${deletingBibit?.nama_jenis}"? Tindakan ini tidak dapat dibatalkan.`}
                />
            )}
        </DashboardLayout>
    );
}
