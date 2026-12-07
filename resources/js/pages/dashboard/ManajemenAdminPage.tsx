import { Head, router } from '@inertiajs/react';
import { Plus, Edit2, Trash2, Shield, Search, Download } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { AdminDrawer } from '@/components/dashboard/forms/admin-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatRole, USER_ROLES } from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/admin';
import type { User, ChapterPasar } from '@/types/dashboard';

interface ManajemenAdminPageProps {
    admins: User[];
    chapters: ChapterPasar[];
}

export default function ManajemenAdminPage({
    admins = [],
    chapters = [],
}: ManajemenAdminPageProps) {
    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
    } = useDashboardParams();

    const [selectedRole, setSelectedRole] = useState('all');
    const [sortBy, setSortBy] = useState('nama_asc');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
    const [deletingAdmin, setDeletingAdmin] = useState<User | null>(null);

    const handleDelete = (admin: User) => {
        setDeletingAdmin(admin);
    };

    const filteredAdmins = useMemo(() => {
        let list = admins;

        if (selectedRole !== 'all') {
            list = list.filter((a) => a.role === selectedRole);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((a) => {
                const matchName = (a.nama || '').toLowerCase().includes(q);
                const matchEmail = (a.email || '').toLowerCase().includes(q);
                const matchChapter = (a.chapter_pasar?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchId = a.id.toLowerCase().includes(q);

                return matchName || matchEmail || matchChapter || matchId;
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
            case 'role_asc':
                sorted.sort((a, b) =>
                    formatRole(a.role).localeCompare(formatRole(b.role)),
                );
                break;
            case 'role_desc':
                sorted.sort((a, b) =>
                    formatRole(b.role).localeCompare(formatRole(a.role)),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(admins, sorted, urlId);
    }, [admins, selectedRole, searchQuery, sortBy, urlId]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Nama Admin',
            'Email',
            'Peran',
            'Penugasan Chapter',
        ];
        const rows = filteredAdmins.map((item) => [
            item.id,
            item.nama,
            item.email,
            formatRole(item.role),
            item.chapter_pasar?.nama || 'Kabupaten Banyumas (Pusat)',
        ]);
        exportToCsv('data_administrator', headers, rows);
    };

    const columns: TableColumn<User>[] = [
        {
            key: 'id',
            label: 'ID Admin',
            width: '16%',
            render: (item) => (
                <span className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                    ADM-{item.id.substring(0, 6).toUpperCase()}
                </span>
            ),
        },
        {
            key: 'nama',
            label: 'Nama Lengkap',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                        {item.nama ? item.nama.charAt(0).toUpperCase() : 'A'}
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
            key: 'role',
            label: 'Tingkat Peran (Role)',
            width: '22%',
            render: (item) => {
                const isSuper = item.role === USER_ROLES.SUPER_ADMIN;

                return (
                    <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            isSuper
                                ? 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                                : 'border-status-success-border bg-status-success text-status-success-foreground'
                        }`}
                    >
                        <Shield className="size-3" />
                        <span>{formatRole(item.role)}</span>
                    </span>
                );
            },
        },
        {
            key: 'wilayah',
            label: 'Wilayah Penugasan',
            width: '24%',
            render: (item) => (
                <span className="block truncate text-xs font-medium text-foreground">
                    {item.role === USER_ROLES.ADMIN_CHAPTER ? (
                        <EntityLink
                            kind={ENTITY_KIND.CHAPTER}
                            id={item.chapter_pasar_id}
                            nama={item.chapter_pasar?.nama}
                        >
                            {item.chapter_pasar?.nama || 'Chapter Pasar'}
                        </EntityLink>
                    ) : (
                        'Seluruh Kabupaten Banyumas'
                    )}
                </span>
            ),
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
                        onClick={() => setEditingAdmin(item)}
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
                        title="Ubah Admin"
                    >
                        <Edit2 className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Admin"
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAdmins.map((admin, index) => {
                const isSuper = admin.role === USER_ROLES.SUPER_ADMIN;

                return (
                    <div
                        key={admin.id}
                        className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm ${
                            urlId === admin.id ? 'row-focus-flash' : ''
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                                    {admin.nama
                                        ? admin.nama.charAt(0).toUpperCase()
                                        : 'A'}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-bold text-foreground">
                                        {admin.nama}
                                    </h3>
                                    <p className="truncate text-[11px] text-muted-foreground">
                                        {admin.email}
                                    </p>
                                </div>
                            </div>
                            <span
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                    isSuper
                                        ? 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                                        : 'border-status-success-border bg-status-success text-status-success-foreground'
                                }`}
                            >
                                <Shield className="size-3" />
                                <span>{formatRole(admin.role)}</span>
                            </span>
                        </div>

                        <div className="border-t border-border/60 pt-2 text-xs text-muted-foreground">
                            <span className="text-[10px] font-semibold">
                                Penugasan Wilayah:
                            </span>
                            <p className="mt-0.5 truncate font-medium text-foreground">
                                {admin.role === USER_ROLES.ADMIN_CHAPTER ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={admin.chapter_pasar_id}
                                        nama={admin.chapter_pasar?.nama}
                                    >
                                        {admin.chapter_pasar?.nama ||
                                            'Chapter Pasar'}
                                    </EntityLink>
                                ) : (
                                    'Seluruh Kabupaten Banyumas'
                                )}
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-2">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingAdmin(admin)}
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
                                title="Ubah Admin"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDelete(admin)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                title="Hapus Admin"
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
        <DashboardLayout master={{ chapters, admins }}>
            <Head title="Manajemen Admin - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Manajemen Admin
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar akun admin sistem dan penugasan chapter.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Admin</span>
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
                                placeholder="Cari nama atau email admin..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Peran Select */}
                        <SearchableSelect
                            value={selectedRole}
                            onChange={setSelectedRole}
                            options={[
                                { value: 'all', label: 'Semua Peran' },
                                {
                                    value: USER_ROLES.SUPER_ADMIN,
                                    label: 'Super Admin',
                                },
                                {
                                    value: USER_ROLES.ADMIN_PUSAT,
                                    label: 'Admin Pusat',
                                },
                                {
                                    value: USER_ROLES.ADMIN_CHAPTER,
                                    label: 'Admin Chapter',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Peran"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A-Z)' },
                                { value: 'nama_desc', label: 'Nama (Z-A)' },
                                { value: 'role_asc', label: 'Urut Peran' },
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

                        {/* View Mode Toggle */}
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
                    searchPlaceholder="Cari nama atau email admin..."
                    filters={[
                        {
                            id: 'role',
                            label: 'Peran Admin',
                            value: selectedRole,
                            onChange: setSelectedRole,
                            options: [
                                { value: 'all', label: 'Semua Peran' },
                                {
                                    value: USER_ROLES.SUPER_ADMIN,
                                    label: 'Super Admin',
                                },
                                {
                                    value: USER_ROLES.ADMIN_PUSAT,
                                    label: 'Admin Pusat',
                                },
                                {
                                    value: USER_ROLES.ADMIN_CHAPTER,
                                    label: 'Admin Chapter',
                                },
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A-Z)' },
                        { value: 'nama_desc', label: 'Nama (Z-A)' },
                        { value: 'role_asc', label: 'Urut Peran' },
                    ]}
                    onReset={() => {
                        setSelectedRole('all');
                        setSortBy('nama_asc');
                    }}
                />

                {/* 3. Main Data Presentation: Table vs Grid on Desktop, Always Grid on Mobile */}
                {viewMode === 'table' ? (
                    <>
                        <div className="hidden md:block">
                            <DataTable
                                columns={columns}
                                data={filteredAdmins}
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

            {/* Modal Drawer Registrasi / Edit Admin (Figma 14:5374) */}
            <AdminDrawer
                isOpen={isCreateOpen || !!editingAdmin}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditingAdmin(null);
                }}
                admin={editingAdmin}
                chapters={chapters}
            />

            {/* Modal Popup Konfirmasi Hapus Admin */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingAdmin)}
                onClose={() => setDeletingAdmin(null)}
                onConfirm={() => {
                    if (deletingAdmin) {
                        router.delete(destroy.url(deletingAdmin.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingAdmin(null),
                        });
                    }
                }}
                title="Hapus Akun Admin"
                itemName={deletingAdmin?.nama}
                itemType="akun admin"
            />
        </DashboardLayout>
    );
}
