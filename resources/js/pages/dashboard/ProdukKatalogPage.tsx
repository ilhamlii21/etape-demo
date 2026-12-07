import { Head, router, usePage } from '@inertiajs/react';
import {
    Archive,
    Layers,
    MapPin,
    Package,
    Sprout,
    Edit2,
    Trash2,
    Plus,
    Search,
    Download,
    Eye,
    ExternalLink,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { ProdukKatalogDrawer } from '@/components/dashboard/forms/produk-katalog-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { bulkSequential } from '@/lib/bulk-actions';
import {
    exportToCsv,
    cleanKecamatan,
    formatStok,
    withFocusRow,
} from '@/lib/utils';
import { destroy } from '@/routes/katalog';
import type {
    Bidang,
    JenisProduk,
    ProdukKatalog,
    User,
} from '@/types/dashboard';

interface ProdukKatalogPageProps {
    katalog: ProdukKatalog[];
    bidangs?: Bidang[];
    jenisProduks: JenisProduk[];
    stats?: {
        total_produk_katalog: number;
        total_stok: number;
        rata_rata_stok: number;
    };
}

/**
 * ProdukKatalogPage - Halaman Manajemen Produk Katalog (etalase publik, SRS v1.3).
 * Menampilkan ringkasan 4 kartu metrik bento simetris, filter pencarian wilayah/kategori,
 * dual-mode visual grid/tabel data, serta form drawer tambah dan edit stok katalog.
 */
export default function ProdukKatalogPage({
    katalog = [],
    bidangs = [],
    jenisProduks = [],
    stats,
}: ProdukKatalogPageProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const isAdminChapter = authUser?.role === 'admin_chapter';

    const chapterName = isAdminChapter
        ? authUser?.chapter_pasar?.nama
        : undefined;

    const pageTitle = isAdminChapter
        ? `Katalog Produk Chapter ${chapterName || ''}`.trim()
        : 'Produk Katalog';

    const pageDescription = isAdminChapter
        ? `Daftar stok produk katalog yang tersedia di titik chapter ${chapterName || 'Anda'}.`
        : 'Kelola pasokan dan ketersediaan stok produk etalase pertanian Kabupaten Banyumas.';

    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
        tableParams,
    } = useDashboardParams();

    const [selectedKategoriId, setSelectedKategoriId] = useState('all');
    const [sortBy, setSortBy] = useState('nama_asc');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editing, setEditing] = useState<ProdukKatalog | null>(null);
    const [previousDetail, setPreviousDetail] = useState<ProdukKatalog | null>(
        null,
    );
    const [deleting, setDeleting] = useState<ProdukKatalog | null>(null);
    const [bulkDeleteIds, setBulkDeleteIds] = useState<string[]>([]);
    const [detailKatalog, setDetailKatalog] = useState<ProdukKatalog | null>(
        () => {
            if (!urlId) {
                return null;
            }

            return katalog.find((k) => k.id === urlId) || null;
        },
    );

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = katalog.find((k) => k.id === urlId);

            if (found) {
                setDetailKatalog(found);
            }
        }
    }

    // Hitung jumlah kategori produk unik dari data
    const uniqueKategoriCount = useMemo(() => {
        const kategoriIds = new Set<string>();

        katalog.forEach((item) => {
            if (item.jenis_produk?.kategori_produk?.id) {
                kategoriIds.add(item.jenis_produk.kategori_produk.id);
            }
        });

        return kategoriIds.size;
    }, [katalog]);

    // Hitung jumlah kecamatan asal pasokan unik dari data
    const uniqueKecamatanCount = useMemo(() => {
        const kecIds = new Set<string>();

        katalog.forEach((item) => {
            if (item.kecamatan_id) {
                kecIds.add(item.kecamatan_id);
            }
        });

        return kecIds.size > 0 ? kecIds.size : 1;
    }, [katalog]);

    // Format breadcrumb taksonomi produk tanpa duplikasi kata (misal anti "Sayuran • Sayuran")
    const getTaxonomyLabel = (item: ProdukKatalog): string => {
        const kat = item.jenis_produk?.kategori_produk;
        const subBidang = kat?.sub_bidang;
        const bidang = subBidang?.bidang;

        const parts: string[] = [];

        if (kat?.nama_kategori) {
            parts.push(kat.nama_kategori);
        }

        if (
            subBidang?.nama_sub_bidang &&
            subBidang.nama_sub_bidang.toLowerCase() !==
                (kat?.nama_kategori || '').toLowerCase()
        ) {
            parts.push(subBidang.nama_sub_bidang);
        }

        if (
            bidang?.nama_bidang &&
            !parts.some(
                (p) => p.toLowerCase() === bidang.nama_bidang.toLowerCase(),
            )
        ) {
            parts.push(bidang.nama_bidang);
        }

        return parts.slice(0, 2).join(' • ') || 'Pertanian';
    };

    // Format taksonomi induk (Sub-Bidang & Bidang) tanpa mengulang nama kategori pada tabel
    const getParentTaxonomyLabel = (item: ProdukKatalog): string => {
        const kat = item.jenis_produk?.kategori_produk;
        const subBidang = kat?.sub_bidang;
        const bidang = subBidang?.bidang;

        const parts: string[] = [];

        if (
            subBidang?.nama_sub_bidang &&
            subBidang.nama_sub_bidang.toLowerCase() !==
                (kat?.nama_kategori || '').toLowerCase()
        ) {
            parts.push(subBidang.nama_sub_bidang);
        }

        if (
            bidang?.nama_bidang &&
            !parts.some(
                (p) => p.toLowerCase() === bidang.nama_bidang.toLowerCase(),
            )
        ) {
            parts.push(bidang.nama_bidang);
        }

        return parts.join(' • ') || 'Pertanian';
    };

    const formatHargaSatuan = (item: ProdukKatalog): string => {
        const satuan =
            item.jenis_produk?.type === 'bibit_pohon' ? 'batang' : 'kg';

        return `Rp ${Number(item.harga ?? 0).toLocaleString('id-ID')} / ${satuan}`;
    };

    // Filter dan pengurutan data katalog
    const filteredKatalog = useMemo(() => {
        let list = [...katalog];

        if (selectedKategoriId !== 'all') {
            list = list.filter(
                (item) =>
                    item.jenis_produk?.kategori_produk?.id ===
                    selectedKategoriId,
            );
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((item) => {
                const matchName = (item.jenis_produk?.nama_jenis || '')
                    .toLowerCase()
                    .includes(q);
                const matchKategori = (
                    item.jenis_produk?.kategori_produk?.nama_kategori || ''
                )
                    .toLowerCase()
                    .includes(q);
                const matchKecamatan = (item.kecamatan?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchId = item.id.toLowerCase().includes(q);

                return matchName || matchKategori || matchKecamatan || matchId;
            });
        }

        switch (sortBy) {
            case 'nama_asc':
                list.sort((a, b) =>
                    (a.jenis_produk?.nama_jenis || '').localeCompare(
                        b.jenis_produk?.nama_jenis || '',
                    ),
                );
                break;
            case 'nama_desc':
                list.sort((a, b) =>
                    (b.jenis_produk?.nama_jenis || '').localeCompare(
                        a.jenis_produk?.nama_jenis || '',
                    ),
                );
                break;
            case 'stok_desc':
                list.sort((a, b) => b.stok - a.stok);
                break;
            case 'stok_asc':
                list.sort((a, b) => a.stok - b.stok);
                break;
            case 'harga_desc':
                list.sort((a, b) => (b.harga ?? 0) - (a.harga ?? 0));
                break;
            case 'harga_asc':
                list.sort((a, b) => (a.harga ?? 0) - (b.harga ?? 0));
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(katalog, list, urlId);
    }, [katalog, selectedKategoriId, searchQuery, sortBy, urlId]);

    // Ekspor data tabel ke format CSV
    const handleExport = () => {
        const headers = [
            'ID',
            'Jenis Produk',
            'Kategori Produk',
            'Sub Bidang',
            'Bidang',
            'Kecamatan',
            'Chapter Pasar',
            'Harga Satuan (Rp)',
            'Stok Kuantitas (kg)',
            'Status Stok',
            'Tanggal Pembaruan',
        ];
        const rows = filteredKatalog.map((item) => [
            item.id,
            item.jenis_produk?.nama_jenis || 'Jenis Produk',
            item.jenis_produk?.kategori_produk?.nama_kategori || 'Kategori',
            item.jenis_produk?.kategori_produk?.sub_bidang?.nama_sub_bidang ||
                '-',
            item.jenis_produk?.kategori_produk?.sub_bidang?.bidang
                ?.nama_bidang || '-',
            cleanKecamatan(item.kecamatan?.nama) || '-',
            item.kecamatan?.chapter_pasar?.nama || '-',
            item.harga ?? 0,
            item.stok,
            item.stok > 0 ? 'Tersedia' : 'Habis',
            item.updated_at || item.created_at || '-',
        ]);
        exportToCsv('data_produk_katalog', headers, rows);
    };

    const columns: TableColumn<ProdukKatalog>[] = [
        {
            key: 'produk',
            label: 'Jenis Produk',
            width: '24%',
            render: (item) => {
                const jenis = item.jenis_produk;

                return (
                    <div className="flex items-center gap-2.5 py-1">
                        <div className="flex size-7.5 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            {item.foto_url || item.jenis_produk?.foto_url ? (
                                <img
                                    src={
                                        (item.foto_url ||
                                            item.jenis_produk?.foto_url) ??
                                        undefined
                                    }
                                    alt={jenis?.nama_jenis || 'Produk'}
                                    className="size-full object-cover"
                                    loading="lazy"
                                />
                            ) : (
                                <Sprout className="size-4" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.JENIS_PRODUK}
                                    id={item.jenis_id}
                                    nama={jenis?.nama_jenis}
                                >
                                    {jenis?.nama_jenis || 'Produk'}
                                </EntityLink>
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'klasifikasi',
            label: 'Klasifikasi',
            width: '20%',
            render: (item) => {
                const kat = item.jenis_produk?.kategori_produk;
                const parentTaxonomy = getParentTaxonomyLabel(item);

                return (
                    <div className="flex flex-col gap-0.5">
                        <span className="inline-flex w-fit items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <Layers className="size-3 text-muted-foreground" />
                            <span>
                                <EntityLink
                                    kind={ENTITY_KIND.KATEGORI_PRODUK}
                                    id={kat?.id}
                                    nama={kat?.nama_kategori}
                                >
                                    {kat?.nama_kategori || 'Kategori'}
                                </EntityLink>
                            </span>
                        </span>
                        <p className="truncate text-[11px] text-muted-foreground">
                            {parentTaxonomy}
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'wilayah',
            label: 'Wilayah Pasokan',
            width: '22%',
            render: (item) => {
                const kecName = cleanKecamatan(item.kecamatan?.nama);
                const chapterName = item.kecamatan?.chapter_pasar?.nama;

                return (
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
                            <MapPin className="size-3 shrink-0 text-muted-foreground" />
                            <span className="truncate">
                                <EntityLink
                                    kind={ENTITY_KIND.KECAMATAN}
                                    id={item.kecamatan_id}
                                    nama={item.kecamatan?.nama}
                                >
                                    {kecName
                                        ? `Kec. ${kecName}`
                                        : 'Kecamatan -'}
                                </EntityLink>
                            </span>
                        </div>
                        <p className="truncate pl-4 text-[11px] text-muted-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.CHAPTER}
                                id={item.kecamatan?.chapter_pasar_id}
                                nama={chapterName}
                            >
                                {chapterName || '-'}
                            </EntityLink>
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'harga',
            label: 'Harga Satuan',
            width: '18%',
            render: (item) => (
                <span className="text-xs font-medium text-foreground tabular-nums">
                    {formatHargaSatuan(item)}
                </span>
            ),
        },
        {
            key: 'stok',
            label: 'Stok Pasokan',
            width: '16%',
            render: (item) => {
                const isReady = item.stok > 0;

                return (
                    <div className="flex flex-col gap-0.5 tabular-nums">
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-foreground">
                                {formatStok(
                                    item.stok,
                                    item.jenis_produk?.type === 'bibit_pohon'
                                        ? 'batang'
                                        : 'berat',
                                )}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 text-[10px] leading-none font-semibold ${
                                    isReady
                                        ? 'text-status-success-foreground'
                                        : 'text-status-danger-foreground'
                                }`}
                            >
                                <span
                                    className={`size-1.5 shrink-0 rounded-full ${
                                        isReady
                                            ? 'bg-status-success-foreground'
                                            : 'bg-status-danger-foreground'
                                    }`}
                                />
                                <span>{isReady ? 'Tersedia' : 'Habis'}</span>
                            </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                            Diperbarui {item.updated_at || '-'}
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '110px',
            render: (item, index) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailKatalog(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Detail Katalog"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setPreviousDetail(null);
                            setEditing(item);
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
                        className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                        title="Ubah Stok Katalog"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleting(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Produk Katalog"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const renderKatalogCard = (item: ProdukKatalog, index: number) => {
        const isReady = item.stok > 0;
        const jenis = item.jenis_produk;
        const kat = jenis?.kategori_produk;
        const parentTaxonomy = getParentTaxonomyLabel(item);

        const cleanKec = cleanKecamatan(item.kecamatan?.nama);
        const chapterName = item.kecamatan?.chapter_pasar?.nama;

        return (
            <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-colors duration-150"
            >
                <div className="flex flex-col gap-2.5">
                    {/* Header Card: Jenis Produk */}
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            {item.foto_url || item.jenis_produk?.foto_url ? (
                                <img
                                    src={
                                        (item.foto_url ||
                                            item.jenis_produk?.foto_url) ??
                                        undefined
                                    }
                                    alt={jenis?.nama_jenis || 'Produk'}
                                    className="size-full object-cover"
                                    loading="lazy"
                                />
                            ) : (
                                <Sprout className="size-4" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3
                                className="truncate text-sm font-bold text-foreground"
                                title={jenis?.nama_jenis || 'Produk'}
                            >
                                {jenis?.nama_jenis || 'Produk'}
                            </h3>
                        </div>
                    </div>

                    {/* Metadata Substantif 2-Kolom: Klasifikasi & Wilayah Asal Pasokan */}
                    <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                        <div className="min-w-0">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Klasifikasi
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                {kat?.nama_kategori || 'Kategori'}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                                {parentTaxonomy || 'Pertanian'}
                            </p>
                        </div>
                        <div className="min-w-0">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Wilayah Pasokan
                            </span>
                            <p className="truncate font-medium text-foreground">
                                {cleanKec ? `Kec. ${cleanKec}` : 'Kecamatan -'}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                                {chapterName || '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Card: Stok Kuantitas & Aksi */}
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                    <div className="flex flex-col tabular-nums">
                        <div className="flex items-center gap-1.5">
                            <span className="text-base font-bold text-foreground tabular-nums">
                                {formatStok(
                                    item.stok,
                                    item.jenis_produk?.type === 'bibit_pohon'
                                        ? 'batang'
                                        : 'berat',
                                )}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 text-[10px] leading-none font-semibold ${
                                    isReady
                                        ? 'text-status-success-foreground'
                                        : 'text-status-danger-foreground'
                                }`}
                            >
                                <span
                                    className={`size-1.5 shrink-0 rounded-full ${
                                        isReady
                                            ? 'bg-status-success-foreground'
                                            : 'bg-status-danger-foreground'
                                    }`}
                                />
                                <span>{isReady ? 'Tersedia' : 'Habis'}</span>
                            </span>
                        </div>
                        <span className="text-[11px] font-medium text-foreground tabular-nums">
                            {formatHargaSatuan(item)}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                            Diperbarui {item.updated_at || '-'}
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDetailKatalog(item)}
                            className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Lihat Detail"
                        >
                            <Eye className="size-3.5" />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setPreviousDetail(null);
                                setEditing(item);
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
                            className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                            title="Ubah Stok"
                        >
                            <Edit2 className="size-3.5" />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleting(item)}
                            className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                            title="Hapus"
                        >
                            <Trash2 className="size-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <DashboardLayout master={{ bidangs, jenisProduks }}>
            <Head title={`${pageTitle} - ETAPE BMS`} />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            {pageTitle}
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            {pageDescription}
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        className="hidden shrink-0 gap-1.5 font-semibold md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Produk Katalog</span>
                    </Button>
                </div>

                {/* 2. Bento Grid 4 Kartu Metrik Simetris (Desktop Only) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Produk Katalog"
                        value={stats?.total_produk_katalog ?? katalog.length}
                        unit="Jenis Produk"
                        icon={Package}
                    />
                    <StatCard
                        title="Total Stok Siap Pasok"
                        value={formatStok(stats?.total_stok ?? 0)}
                        icon={Archive}
                    />
                    <StatCard
                        title="Kategori Terdaftar"
                        value={uniqueKategoriCount}
                        unit="Kategori"
                        icon={Layers}
                    />
                    <StatCard
                        title="Cakupan Wilayah"
                        value={uniqueKecamatanCount}
                        unit="Kecamatan"
                        icon={MapPin}
                    />
                </div>

                {/* 3. Toolbar Data Terpadu (Desktop) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Bar */}
                        <div className="relative flex h-8.5 w-52 items-center sm:w-64">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama produk atau wilayah..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Kategori */}
                        <SearchableSelect
                            value={selectedKategoriId}
                            onChange={setSelectedKategoriId}
                            options={[
                                { value: 'all', label: 'Semua Kategori' },
                                ...Array.from(
                                    new Map(
                                        katalog
                                            .filter(
                                                (k) =>
                                                    k.jenis_produk
                                                        ?.kategori_produk,
                                            )
                                            .map((k) => [
                                                k.jenis_produk!.kategori_produk!
                                                    .id,
                                                k.jenis_produk!.kategori_produk!
                                                    .nama_kategori,
                                            ]),
                                    ).entries(),
                                ).map(([id, label]) => ({
                                    value: id,
                                    label,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Semua Kategori"
                        />

                        {/* Pengurutan */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A-Z)' },
                                { value: 'nama_desc', label: 'Nama (Z-A)' },
                                {
                                    value: 'stok_desc',
                                    label: 'Stok Terbanyak',
                                },
                                { value: 'stok_asc', label: 'Stok Terkecil' },
                                {
                                    value: 'harga_desc',
                                    label: 'Harga Tertinggi',
                                },
                                {
                                    value: 'harga_asc',
                                    label: 'Harga Terendah',
                                },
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

                        {/* Toggle Mode Tampilan (Tabel vs Grid) */}
                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                {/* Mobile Filter FAB */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari nama produk katalog..."
                    filters={[
                        {
                            id: 'sort',
                            label: 'Urutan Data',
                            value: sortBy,
                            onChange: setSortBy,
                            options: [
                                { value: 'nama_asc', label: 'Nama (A-Z)' },
                                { value: 'nama_desc', label: 'Nama (Z-A)' },
                                {
                                    value: 'stok_desc',
                                    label: 'Stok Terbanyak',
                                },
                            ],
                        },
                    ]}
                />

                <FocusTargetNotice urlId={urlId} sumber={katalog} />

                {/* 4. Presentasi Data: Tabel vs Grid */}
                {viewMode === 'table' ? (
                    <>
                        <div className="hidden md:block">
                            <DataTable
                                columns={columns}
                                enableSelection
                                onBulkDelete={(ids) =>
                                    setBulkDeleteIds(ids.map(String))
                                }
                                data={filteredKatalog}
                                hideSearch={true}
                                searchPlaceholder="Cari nama produk katalog..."
                                itemsPerPage={8}
                                emptyMessage="Belum ada produk katalog yang terdaftar."
                                {...tableParams}
                            />
                        </div>
                        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 md:hidden">
                            {filteredKatalog.map((item, index) =>
                                renderKatalogCard(item, index),
                            )}
                        </div>
                    </>
                ) : (
                    <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredKatalog.map((item, index) =>
                            renderKatalogCard(item, index),
                        )}
                    </div>
                )}
            </div>

            {/* Slide-out Drawer Detail Katalog Produk */}
            <SlideOverDrawer
                isOpen={Boolean(detailKatalog)}
                onClose={() => setDetailKatalog(null)}
                title={
                    detailKatalog?.jenis_produk?.nama_jenis ||
                    'Detail Produk Katalog'
                }
                subtitle={
                    detailKatalog
                        ? getTaxonomyLabel(detailKatalog)
                        : 'Katalog Publik'
                }
                footer={
                    detailKatalog ? (
                        <div className="flex w-full items-center justify-end gap-2">
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                    const target = detailKatalog;
                                    setDetailKatalog(null);
                                    setDeleting(target);
                                }}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Hapus</span>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    const target = detailKatalog;
                                    setPreviousDetail(target);
                                    setDetailKatalog(null);
                                    setEditing(target);
                                }}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Edit2 className="size-3.5" />
                                <span>Ubah Stok</span>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <a
                                    href={`/katalog/${detailKatalog.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="size-3.5 text-primary" />
                                    <span>Lihat Etalase</span>
                                </a>
                            </Button>
                        </div>
                    ) : undefined
                }
            >
                {detailKatalog && (
                    <div className="flex flex-col gap-5 text-sm">
                        {/* Foto Produk */}
                        {(detailKatalog.foto_url ||
                            detailKatalog.jenis_produk?.foto_url) && (
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border/80 bg-muted">
                                <img
                                    src={
                                        (detailKatalog.foto_url ||
                                            detailKatalog.jenis_produk
                                                ?.foto_url) ??
                                        undefined
                                    }
                                    alt={
                                        detailKatalog.jenis_produk
                                            ?.nama_jenis || 'Produk'
                                    }
                                    className="size-full object-cover"
                                />
                            </div>
                        )}

                        {/* Section 1: Ringkasan Stok & Ketersediaan */}
                        <div className="rounded-xl border border-border/80 bg-muted/20 p-4">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Stok Etalase
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                                <span className="text-2xl font-bold text-foreground tabular-nums">
                                    {formatStok(
                                        detailKatalog.stok,
                                        detailKatalog.jenis_produk?.type ===
                                            'bibit_pohon'
                                            ? 'batang'
                                            : 'berat',
                                    )}
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] leading-none font-semibold ${
                                        detailKatalog.stok > 0
                                            ? 'border-status-success-border bg-status-success text-status-success-foreground'
                                            : 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                                    }`}
                                >
                                    <span
                                        className={`size-1.5 shrink-0 rounded-full ${
                                            detailKatalog.stok > 0
                                                ? 'bg-status-success-foreground'
                                                : 'bg-status-danger-foreground'
                                        }`}
                                    />
                                    <span>
                                        {detailKatalog.stok > 0
                                            ? 'Tersedia'
                                            : 'Habis'}
                                    </span>
                                </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground tabular-nums">
                                <span>
                                    Total fisik:{' '}
                                    {detailKatalog.stok.toLocaleString('id-ID')}{' '}
                                    {detailKatalog.jenis_produk?.type ===
                                    'bibit_pohon'
                                        ? 'batang'
                                        : 'kg'}
                                </span>
                                {detailKatalog.harga !== undefined &&
                                    detailKatalog.harga !== null && (
                                        <span>
                                            Harga Satuan:{' '}
                                            <strong className="font-semibold text-foreground">
                                                {formatHargaSatuan(
                                                    detailKatalog,
                                                )}
                                            </strong>
                                        </span>
                                    )}
                            </div>
                        </div>

                        {/* Section 2: Wilayah & Lokasi Distribusi */}
                        <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-4">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Wilayah Pasokan
                            </span>
                            <div className="flex items-center gap-2">
                                <MapPin className="size-4 text-primary" />
                                <div>
                                    <p className="font-semibold text-foreground">
                                        Kecamatan{' '}
                                        {cleanKecamatan(
                                            detailKatalog.kecamatan?.nama,
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {detailKatalog.kecamatan?.chapter_pasar
                                            ?.nama || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Taksonomi & Klasifikasi */}
                        <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-4">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Klasifikasi
                            </span>
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div>
                                    <span className="text-muted-foreground">
                                        Kategori:
                                    </span>
                                    <p className="font-semibold text-foreground">
                                        {detailKatalog.jenis_produk
                                            ?.kategori_produk?.nama_kategori ||
                                            '-'}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        Sub-Bidang:
                                    </span>
                                    <p className="font-semibold text-foreground">
                                        {detailKatalog.jenis_produk
                                            ?.kategori_produk?.sub_bidang
                                            ?.nama_sub_bidang || '-'}
                                    </p>
                                </div>
                                <div className="col-span-2 border-t border-border/60 pt-2">
                                    <span className="text-muted-foreground">
                                        Bidang:
                                    </span>
                                    <p className="font-semibold text-foreground">
                                        {detailKatalog.jenis_produk
                                            ?.kategori_produk?.sub_bidang
                                            ?.bidang?.nama_bidang ||
                                            'Pertanian'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Section 4: Riwayat Pembaruan */}
                        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
                            <span>Pembaruan Terakhir:</span>
                            <span className="font-medium text-foreground">
                                {detailKatalog.updated_at || '-'}
                            </span>
                        </div>
                    </div>
                )}
            </SlideOverDrawer>

            {/* Modal & Drawer */}
            <ProdukKatalogDrawer
                isOpen={isCreateOpen || Boolean(editing)}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditing(null);
                    setPreviousDetail(null);
                }}
                onBack={
                    previousDetail
                        ? () => {
                              const prev = previousDetail;
                              setEditing(null);
                              setPreviousDetail(null);
                              setDetailKatalog(prev);
                          }
                        : undefined
                }
                produkKatalog={editing}
                jenisProduks={jenisProduks}
            />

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
                title="Hapus Produk Katalog Terpilih"
                itemType="produk katalog"
                itemCount={bulkDeleteIds.length}
                confirmText="Hapus Semua"
            />

            <DeleteConfirmationModal
                isOpen={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={() => {
                    if (deleting) {
                        router.delete(destroy.url(deleting.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeleting(null),
                        });
                    }
                }}
                title="Hapus Produk Katalog"
                description="Apakah Anda yakin ingin menghapus produk ini dari etalase katalog publik?"
                itemName={deleting ? deleting.jenis_produk?.nama_jenis : ''}
                itemType="produk katalog"
            />
        </DashboardLayout>
    );
}
