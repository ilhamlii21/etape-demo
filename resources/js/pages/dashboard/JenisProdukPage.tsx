import { Head, router } from '@inertiajs/react';
import {
    Download,
    Edit2,
    Eye,
    Layers,
    Package,
    Plus,
    Search,
    Sprout,
    Trash2,
    TreeDeciduous,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { JenisProdukDrawer } from '@/components/dashboard/forms/jenis-produk-drawer';
import { JenisProdukDetailDrawer } from '@/components/dashboard/jenis-produk-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
    LABEL_METODE_PERBANYAKAN,
    LABEL_POLA_PANEN,
    LABEL_TIPE_JENIS_PRODUK,
    TIPE_JENIS_PRODUK,
    kelasBadgeTipeJenisProduk,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { useDrawerHistory } from '@/hooks/use-drawer-history';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { exportToCsv, withFocusRow } from '@/lib/utils';
import { destroy } from '@/routes/jenis-produk';
import type { Bidang, JenisProduk, KategoriProduk } from '@/types/dashboard';

interface JenisProdukPageProps {
    jenisProduk: JenisProduk[];
    kategoriProduks: KategoriProduk[];
    bidangs?: Bidang[];
    stats: {
        total_jenis: number;
        total_kategori: number;
        rata_durasi_hari: number;
        total_tanaman?: number;
        total_bibit?: number;
        total_siklus_aktif?: number;
    };
}

/**
 * Detail klasifikasi STI per baris: pola panen (tanaman) atau metode
 * perbanyakan (bibit pohon). Bibit pohon tidak memakai durasi panen.
 */
function labelKlasifikasi(item: JenisProduk): string {
    if (item.type === TIPE_JENIS_PRODUK.BIBIT_POHON) {
        return item.metode_perbanyakan
            ? LABEL_METODE_PERBANYAKAN[item.metode_perbanyakan]
            : 'Metode belum diisi';
    }

    if (item.pola_panen === undefined || item.pola_panen === null) {
        return 'Pola panen belum diisi';
    }

    const pola = LABEL_POLA_PANEN[item.pola_panen];

    if (
        item.pola_panen === 'panen_berulang' &&
        item.interval_panen_hari &&
        item.jumlah_interval
    ) {
        return `${pola} · tiap ${item.interval_panen_hari} hari × ${item.jumlah_interval}`;
    }

    return pola;
}

export default function JenisProdukPage({
    jenisProduk = [],
    kategoriProduks = [],
    bidangs = [],
    stats,
}: JenisProdukPageProps) {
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

    const [selectedKategoriId, setSelectedKategoriId] = useState('all');
    const [selectedTipe, setSelectedTipe] = useState<string>('all');
    const [sortBy, setSortBy] = useState('nama_asc');
    const [deletingJenis, setDeletingJenis] = useState<JenisProduk | null>(
        null,
    );

    // Otomasi riwayat drawer (View -> Edit -> Back -> View)
    const {
        detailItem: detailJenis,
        editingItem: editingJenis,
        isCreateOpen,
        openDetail,
        openCreate,
        openEdit,
        handleBackFromForm,
        closeForm,
        closeDetail,
    } = useDrawerHistory<JenisProduk>(null);

    const handleDelete = (item: JenisProduk) => {
        setDeletingJenis(item);
    };

    const filteredJenis = useMemo(() => {
        let list = jenisProduk;

        if (urlId) {
            const matchId = jenisProduk.some((j) => j.id === urlId);

            if (matchId) {
                list = list.filter((j) => j.id === urlId);
            } else {
                const matchKat = jenisProduk.some(
                    (j) => j.kategori_produk_id === urlId,
                );

                if (matchKat) {
                    list = list.filter((j) => j.kategori_produk_id === urlId);
                } else {
                    const matchSub = jenisProduk.some(
                        (j) => j.kategori_produk?.sub_bidang_id === urlId,
                    );

                    if (matchSub) {
                        list = list.filter(
                            (j) => j.kategori_produk?.sub_bidang_id === urlId,
                        );
                    } else {
                        const matchBidang = jenisProduk.some(
                            (j) =>
                                j.kategori_produk?.sub_bidang?.bidang_id ===
                                urlId,
                        );

                        if (matchBidang) {
                            list = list.filter(
                                (j) =>
                                    j.kategori_produk?.sub_bidang?.bidang_id ===
                                    urlId,
                            );
                        }
                    }
                }
            }
        }

        if (selectedKategoriId !== 'all') {
            list = list.filter(
                (j) => j.kategori_produk_id === selectedKategoriId,
            );
        }

        if (selectedTipe !== 'all') {
            list = list.filter(
                (j) => (j.type || TIPE_JENIS_PRODUK.TANAMAN) === selectedTipe,
            );
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((j) => {
                const matchName = j.nama_jenis.toLowerCase().includes(q);
                const matchKat = (j.kategori_produk?.nama_kategori || '')
                    .toLowerCase()
                    .includes(q);
                const matchTipe = labelKlasifikasi(j).toLowerCase().includes(q);
                const matchId = j.id.toLowerCase().includes(q);

                return matchName || matchKat || matchTipe || matchId;
            });
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'nama_asc':
                sorted.sort((a, b) => a.nama_jenis.localeCompare(b.nama_jenis));
                break;
            case 'nama_desc':
                sorted.sort((a, b) => b.nama_jenis.localeCompare(a.nama_jenis));
                break;
            case 'siklus_desc':
                sorted.sort(
                    (a, b) =>
                        (b.total_siklus_aktif || 0) -
                        (a.total_siklus_aktif || 0),
                );
                break;
            case 'tipe_asc':
                sorted.sort((a, b) =>
                    labelKlasifikasi(a).localeCompare(labelKlasifikasi(b)),
                );
                break;
            case 'durasi_asc':
                sorted.sort(
                    (a, b) =>
                        (a.durasi_panen_hari || 0) - (b.durasi_panen_hari || 0),
                );
                break;
            case 'durasi_desc':
                sorted.sort(
                    (a, b) =>
                        (b.durasi_panen_hari || 0) - (a.durasi_panen_hari || 0),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu penyaring maupun urutan.
        return withFocusRow(jenisProduk, sorted, urlId);
    }, [
        jenisProduk,
        selectedKategoriId,
        selectedTipe,
        searchQuery,
        sortBy,
        urlId,
    ]);

    /**
     * Parameter `id` mengecilkan daftar: sebagai id baris, induk kategori, sub
     * bidang, atau bidang. Chip menyebut tingkat mana yang sedang berlaku agar
     * penyaringnya bisa dilepas.
     */
    const chipsSaring: PenyaringAktif[] = useMemo(() => {
        if (!urlId) {
            return [];
        }

        const baris = jenisProduk.find((j) => j.id === urlId);
        const kategori = jenisProduk.find(
            (j) => j.kategori_produk_id === urlId,
        )?.kategori_produk;
        const sub = jenisProduk.find(
            (j) => j.kategori_produk?.sub_bidang_id === urlId,
        )?.kategori_produk?.sub_bidang;
        const bidang = jenisProduk.find(
            (j) => j.kategori_produk?.sub_bidang?.bidang_id === urlId,
        )?.kategori_produk?.sub_bidang?.bidang;

        const label = baris
            ? 'Jenis Produk'
            : kategori
              ? 'Kategori Produk'
              : sub
                ? 'Sub Bidang'
                : bidang
                  ? 'Bidang'
                  : null;
        const nilai =
            baris?.nama_jenis ??
            kategori?.nama_kategori ??
            sub?.nama_sub_bidang ??
            bidang?.nama_bidang ??
            null;

        if (!label) {
            return [];
        }

        return [
            {
                kunci: 'id',
                label,
                nilai,
                onLepas: () => setUrlParams({ id: null, page: null }),
            },
        ];
    }, [jenisProduk, urlId, setUrlParams]);

    const handleExport = () => {
        const headers = [
            'ID',
            'Jenis Produk',
            'Tipe',
            'Kategori Produk',
            'Sub Bidang',
            'Bidang',
            'Durasi Panen (Hari)',
            'Pola Panen',
            'Interval Panen (Hari)',
            'Jumlah Interval',
            'Metode Perbanyakan',
            'Siklus Tanam Aktif',
        ];
        const rows = filteredJenis.map((item) => [
            item.id,
            item.nama_jenis,
            item.type
                ? LABEL_TIPE_JENIS_PRODUK[item.type]
                : LABEL_TIPE_JENIS_PRODUK[TIPE_JENIS_PRODUK.TANAMAN],
            item.kategori_produk?.nama_kategori || '-',
            item.kategori_produk?.sub_bidang?.nama_sub_bidang || 'Hasil Bumi',
            item.kategori_produk?.sub_bidang?.bidang?.nama_bidang ||
                'Pertanian',
            item.durasi_panen_hari ?? '',
            item.pola_panen ? LABEL_POLA_PANEN[item.pola_panen] : '',
            item.interval_panen_hari ?? '',
            item.jumlah_interval ?? '',
            item.metode_perbanyakan
                ? LABEL_METODE_PERBANYAKAN[item.metode_perbanyakan]
                : '',
            item.total_siklus_aktif ?? 0,
        ]);
        exportToCsv('data_jenis_produk', headers, rows);
    };

    const columns: TableColumn<JenisProduk>[] = [
        {
            key: 'nama',
            label: 'Jenis Produk',
            width: '28%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2.5 py-1">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                        {item.type === TIPE_JENIS_PRODUK.BIBIT_POHON ? (
                            <TreeDeciduous className="size-3.5" />
                        ) : (
                            <Sprout className="size-3.5" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="block w-full truncate rounded-sm text-left text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                        >
                            {item.nama_jenis}
                        </button>
                    </div>
                </div>
            ),
        },
        {
            key: 'klasifikasi',
            label: 'Klasifikasi',
            width: '22%',
            render: (item) => {
                const kp = item.kategori_produk;
                const sb = kp?.sub_bidang;
                const b = sb?.bidang;

                return (
                    <div className="flex flex-col py-1 text-[11px] leading-tight">
                        {/* Tingkat 1: Bidang */}
                        <div className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-primary/70" />
                            <EntityLink
                                kind={ENTITY_KIND.BIDANG}
                                id={b?.id}
                                nama={b?.nama_bidang}
                                className="truncate hover:text-primary"
                            >
                                {b?.nama_bidang || 'Tanpa Bidang'}
                            </EntityLink>
                        </div>

                        {/* Tingkat 2: Sub Bidang */}
                        <div className="ml-[3px] flex min-w-0 items-center gap-1.5 border-l border-border/80 pt-0.5 pl-2 text-muted-foreground">
                            <span className="w-1.5 shrink-0 border-b border-border/80" />
                            <EntityLink
                                kind={ENTITY_KIND.SUB_BIDANG}
                                id={sb?.id}
                                nama={sb?.nama_sub_bidang}
                                className="truncate hover:text-foreground"
                            >
                                {sb?.nama_sub_bidang || 'Tanpa Sub Bidang'}
                            </EntityLink>
                        </div>

                        {/* Tingkat 3: Kategori Produk */}
                        <div className="ml-[3px] flex min-w-0 items-center gap-1.5 border-l border-border/80 pt-0.5 pl-4 text-muted-foreground">
                            <span className="w-1.5 shrink-0 border-b border-border/80" />
                            <EntityLink
                                kind={ENTITY_KIND.KATEGORI_PRODUK}
                                id={kp?.id}
                                nama={kp?.nama_kategori}
                                className="truncate hover:text-foreground"
                            >
                                {kp?.nama_kategori || 'Tanpa Kategori'}
                            </EntityLink>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'tipe',
            label: 'Pola & Metode',
            width: '20%',
            render: (item) => {
                const isBibit = item.type === TIPE_JENIS_PRODUK.BIBIT_POHON;
                const Icon = isBibit ? TreeDeciduous : Sprout;

                return (
                    <div className="flex min-w-0 flex-col gap-0.5 py-1">
                        <span
                            className={`inline-flex w-fit items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${kelasBadgeTipeJenisProduk(item.type)}`}
                        >
                            <Icon className="size-3" />
                            {isBibit ? 'Bibit Pohon' : 'Tanaman'}
                        </span>
                        <span className="truncate text-[11px] text-muted-foreground">
                            {labelKlasifikasi(item)}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'durasi',
            label: 'Durasi Panen',
            width: '12%',
            render: (item) => (
                <div className="flex items-center py-1 text-xs font-semibold tabular-nums">
                    {item.durasi_panen_hari ? (
                        <span className="text-foreground">
                            ~{item.durasi_panen_hari} Hari
                        </span>
                    ) : (
                        <span className="text-muted-foreground/60">—</span>
                    )}
                </div>
            ),
        },
        {
            key: 'siklus',
            label: 'Siklus Aktif',
            width: '18%',
            render: (item) => {
                const total = item.total_siklus_aktif ?? 0;

                return (
                    <div className="flex items-baseline py-1 tabular-nums">
                        {total > 0 ? (
                            <span className="text-xs font-semibold text-foreground">
                                {total} Siklus
                            </span>
                        ) : (
                            <span className="text-xs text-muted-foreground/70">
                                0 Siklus
                            </span>
                        )}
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
                        title="Lihat Rincian Jenis Produk"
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
                        title="Ubah Jenis Produk"
                    >
                        <Edit2 className="size-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus Jenis Produk"
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJenis.map((item, index) => {
                const isBibit = item.type === TIPE_JENIS_PRODUK.BIBIT_POHON;
                const Icon = isBibit ? TreeDeciduous : Sprout;
                const totalSiklus = item.total_siklus_aktif ?? 0;

                return (
                    <div
                        key={item.id}
                        className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150 ${
                            urlId === item.id ? 'row-focus-flash' : ''
                        }`}
                    >
                        <div className="flex flex-col gap-3">
                            {/* Header: Ikon + Nama + Badge Tipe */}
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 items-start gap-2.5">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                        <Icon className="size-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => openDetail(item)}
                                            className="block w-full truncate rounded-sm text-left text-sm leading-tight font-bold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                                        >
                                            {item.nama_jenis}
                                        </button>
                                        <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
                                            <EntityLink
                                                kind={
                                                    ENTITY_KIND.KATEGORI_PRODUK
                                                }
                                                id={item.kategori_produk?.id}
                                                nama={
                                                    item.kategori_produk
                                                        ?.nama_kategori
                                                }
                                            >
                                                {item.kategori_produk
                                                    ?.nama_kategori || '—'}
                                            </EntityLink>
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${kelasBadgeTipeJenisProduk(item.type)}`}
                                >
                                    {isBibit ? 'Bibit Pohon' : 'Tanaman'}
                                </span>
                            </div>

                            {/* Bento Karakteristik 2-Kolom (Identik dengan Chapter & Lahan) */}
                            <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] leading-none font-medium text-muted-foreground">
                                        Taksonomi
                                    </p>
                                    <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                                        <span className="truncate text-sm font-bold text-foreground">
                                            <EntityLink
                                                kind={ENTITY_KIND.SUB_BIDANG}
                                                id={
                                                    item.kategori_produk
                                                        ?.sub_bidang?.id
                                                }
                                                nama={
                                                    item.kategori_produk
                                                        ?.sub_bidang
                                                        ?.nama_sub_bidang
                                                }
                                            >
                                                {item.kategori_produk
                                                    ?.sub_bidang
                                                    ?.nama_sub_bidang ||
                                                    'Hasil Bumi'}
                                            </EntityLink>
                                        </span>
                                        <span className="truncate text-[11px] font-medium text-muted-foreground">
                                            <EntityLink
                                                kind={ENTITY_KIND.BIDANG}
                                                id={
                                                    item.kategori_produk
                                                        ?.sub_bidang?.bidang?.id
                                                }
                                                nama={
                                                    item.kategori_produk
                                                        ?.sub_bidang?.bidang
                                                        ?.nama_bidang
                                                }
                                            >
                                                {item.kategori_produk
                                                    ?.sub_bidang?.bidang
                                                    ?.nama_bidang ||
                                                    'Pertanian'}
                                            </EntityLink>
                                        </span>
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[11px] leading-none font-medium text-muted-foreground">
                                        {isBibit ? 'Metode' : 'Durasi Panen'}
                                    </p>
                                    <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                                        <span className="truncate text-sm font-bold text-foreground tabular-nums">
                                            {item.durasi_panen_hari
                                                ? `~${item.durasi_panen_hari} Hari`
                                                : isBibit
                                                  ? 'Bibit Pohon'
                                                  : '—'}
                                        </span>
                                        <span className="truncate text-[11px] font-medium text-muted-foreground">
                                            {labelKlasifikasi(item)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Card: Siklus Aktif & Tombol Aksi */}
                        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                            <div className="flex items-baseline gap-1.5 tabular-nums">
                                <span className="text-base font-bold text-foreground">
                                    {totalSiklus}
                                </span>
                                <span className="text-[11px] font-medium text-muted-foreground">
                                    Siklus Aktif
                                </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => openDetail(item)}
                                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                                    title="Lihat Rincian Jenis Produk"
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
                                    title="Ubah Jenis Produk"
                                >
                                    <Edit2 className="size-3.5" />
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDelete(item)}
                                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                    title="Hapus Jenis Produk"
                                >
                                    <Trash2 className="size-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return (
        <DashboardLayout
            master={{ jenisProduks: jenisProduk, kategoriProduks, bidangs }}
        >
            <Head title="Data Jenis Produk - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Jenis Produk
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar jenis produk pertanian dan estimasi waktu
                            panen.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={openCreate}
                        className="hidden shrink-0 gap-1.5 md:inline-flex"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Jenis Produk</span>
                    </Button>
                </div>

                {/* 2. 4 Bento Cards Simetris (Unclickable & Unhoverable Sesuai Permintaan) */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Jenis Produk"
                        value={stats?.total_jenis ?? jenisProduk.length}
                        unit="Jenis"
                        icon={Package}
                    />
                    <StatCard
                        title="Jenis Tanaman"
                        value={
                            stats?.total_tanaman ??
                            jenisProduk.filter(
                                (j) =>
                                    (j.type || TIPE_JENIS_PRODUK.TANAMAN) ===
                                    TIPE_JENIS_PRODUK.TANAMAN,
                            ).length
                        }
                        unit="Jenis"
                        icon={Sprout}
                    />
                    <StatCard
                        title="Jenis Bibit Pohon"
                        value={
                            stats?.total_bibit ??
                            jenisProduk.filter(
                                (j) => j.type === TIPE_JENIS_PRODUK.BIBIT_POHON,
                            ).length
                        }
                        unit="Jenis"
                        icon={TreeDeciduous}
                    />
                    <StatCard
                        title="Siklus Tanam Aktif"
                        value={
                            stats?.total_siklus_aktif ??
                            jenisProduk.reduce(
                                (acc, j) => acc + (j.total_siklus_aktif || 0),
                                0,
                            )
                        }
                        unit="Siklus"
                        icon={Layers}
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex h-8.5 w-48 items-center xl:w-56">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari jenis produk..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Tipe Dropdown */}
                        <SearchableSelect
                            value={selectedTipe}
                            onChange={setSelectedTipe}
                            options={[
                                { value: 'all', label: 'Semua Tipe' },
                                {
                                    value: TIPE_JENIS_PRODUK.TANAMAN,
                                    label: 'Tanaman',
                                },
                                {
                                    value: TIPE_JENIS_PRODUK.BIBIT_POHON,
                                    label: 'Bibit Pohon',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Semua Tipe"
                        />

                        {/* Filter Kategori Select */}
                        <SearchableSelect
                            value={selectedKategoriId}
                            onChange={setSelectedKategoriId}
                            options={[
                                { value: 'all', label: 'Semua Kategori' },
                                ...kategoriProduks.map((k) => ({
                                    value: k.id,
                                    label: k.nama_kategori,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Semua Kategori"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'nama_asc', label: 'Nama (A–Z)' },
                                { value: 'nama_desc', label: 'Nama (Z–A)' },
                                {
                                    value: 'siklus_desc',
                                    label: 'Siklus Terbanyak',
                                },
                                {
                                    value: 'durasi_asc',
                                    label: 'Panen Tercepat',
                                },
                                {
                                    value: 'durasi_desc',
                                    label: 'Panen Terlama',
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
                            className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40"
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
                    searchPlaceholder="Cari jenis produk..."
                    filters={[
                        {
                            id: 'tipe',
                            label: 'Tipe',
                            value: selectedTipe,
                            onChange: setSelectedTipe,
                            options: [
                                { value: 'all', label: 'Semua Tipe' },
                                {
                                    value: TIPE_JENIS_PRODUK.TANAMAN,
                                    label: 'Tanaman',
                                },
                                {
                                    value: TIPE_JENIS_PRODUK.BIBIT_POHON,
                                    label: 'Bibit Pohon',
                                },
                            ],
                        },
                        {
                            id: 'kategori',
                            label: 'Kategori Produk',
                            value: selectedKategoriId,
                            onChange: setSelectedKategoriId,
                            options: [
                                { value: 'all', label: 'Semua Kategori' },
                                ...kategoriProduks.map((k) => ({
                                    value: k.id,
                                    label: k.nama_kategori,
                                })),
                            ],
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'nama_asc', label: 'Nama (A–Z)' },
                        { value: 'nama_desc', label: 'Nama (Z–A)' },
                        { value: 'siklus_desc', label: 'Siklus Terbanyak' },
                        { value: 'durasi_asc', label: 'Panen Tercepat' },
                        { value: 'durasi_desc', label: 'Panen Terlama' },
                    ]}
                    onReset={() => {
                        setSelectedTipe('all');
                        setSelectedKategoriId('all');
                        setSortBy('nama_asc');
                    }}
                />

                {/* 4. Main Data Presentation: Table vs Grid on Desktop, Always Grid on Mobile */}
                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredJenis}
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

            {/* Modal Drawer Tambah / Edit Jenis Produk (Mendukung Back Navigasi Otomatis) */}
            <JenisProdukDrawer
                isOpen={isCreateOpen || !!editingJenis}
                onClose={closeForm}
                onBack={handleBackFromForm}
                jenisProduk={editingJenis}
                kategoriProduks={kategoriProduks}
            />

            {/* Drawer Rincian Komprehensif Jenis Produk */}
            <JenisProdukDetailDrawer
                detail={detailJenis}
                onClose={closeDetail}
                onEdit={(item) => openEdit(item, true)}
                onDelete={(item) => {
                    handleDelete(item);
                    closeDetail();
                }}
            />

            {/* Modal Popup Konfirmasi Hapus Jenis Produk */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingJenis)}
                onClose={() => setDeletingJenis(null)}
                onConfirm={() => {
                    if (deletingJenis) {
                        router.delete(destroy.url(deletingJenis.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingJenis(null),
                        });
                    }
                }}
                title="Hapus Data Jenis Produk"
                itemName={deletingJenis?.nama_jenis}
                itemType="data jenis produk"
            />
        </DashboardLayout>
    );
}
