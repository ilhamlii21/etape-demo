import { Head } from '@inertiajs/react';
import {
    Download,
    Eye,
    Package,
    Plus,
    Search,
    ShoppingBag,
    Sprout,
    Wallet,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { DataGridPagination } from '@/components/dashboard/data-grid-pagination';
import { DataTable } from '@/components/dashboard/data-table';
import type { TableColumn } from '@/components/dashboard/data-table';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { PesananDrawer } from '@/components/dashboard/forms/pesanan-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import PesananCard from '@/components/dashboard/pesanan-card';
import PesananDetailDrawer from '@/components/dashboard/pesanan-detail-drawer';
import {
    hitungRingkasanHargaSatuan,
    PesananItemsPreview,
    PesananKecamatanPreview,
} from '@/components/dashboard/pesanan-items-preview';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatRole, USER_ROLES } from '@/constants/roles';
import { TIPE_JENIS_PRODUK } from '@/constants/statuses';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import {
    cleanKecamatan,
    exportToCsv,
    formatStok,
    withFocusRow,
} from '@/lib/utils';
import type { Kecamatan, Pesanan, ProdukKatalog } from '@/types/dashboard';

interface PaginatedPesanan {
    data: Pesanan[];
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
}

interface PesananStats {
    total_pesanan: number;
    total_nilai_pesanan: number;
    total_volume_kg: number;
    total_bibit_batang: number;
    katalog_siap_pesan: number;
}

interface PesananPageProps {
    pesanan?: PaginatedPesanan | Pesanan[];
    katalogTersedia?: ProdukKatalog[];
    kecamatans?: Kecamatan[];
    stats?: PesananStats;
}

function isBibitPohon(tipe?: string | null): boolean {
    return tipe === TIPE_JENIS_PRODUK.BIBIT_POHON;
}

function formatRupiah(nominal: number | string | null | undefined): string {
    const nilai = Number(nominal ?? 0);

    if (!Number.isFinite(nilai)) {
        return 'Rp 0';
    }

    return `Rp ${Math.round(nilai).toLocaleString('id-ID')}`;
}

function formatTanggalTabel(value?: string | null): string {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function formatNamaChapter(nama: string): string {
    return nama.toLowerCase().startsWith('chapter') ? nama : `Chapter ${nama}`;
}

function hitungKuantitasPesanan(item: Pesanan): {
    totalKg: number;
    totalBatang: number;
    totalFisik: number;
    teksUtama: string;
} {
    const details = item.detail_pesanan ?? [];
    let totalKg = 0;
    let totalBatang = 0;

    for (const d of details) {
        const tipe = d.produk_katalog?.jenis_produk?.type;

        if (isBibitPohon(tipe)) {
            totalBatang += Number(d.jumlah || 0);
        } else {
            totalKg += Number(d.jumlah || 0);
        }
    }

    const teksUtama =
        [
            totalKg > 0 ? `${totalKg.toLocaleString('id-ID')} Kg` : null,
            totalBatang > 0
                ? `${totalBatang.toLocaleString('id-ID')} Batang`
                : null,
        ]
            .filter(Boolean)
            .join(' • ') || '0 Kg';

    return {
        totalKg,
        totalBatang,
        totalFisik: totalKg + totalBatang,
        teksUtama,
    };
}

export default function PesananPage({
    pesanan,
    katalogTersedia = [],
    kecamatans = [],
    stats,
}: PesananPageProps) {
    const {
        urlId,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        tableParams,
        urlSort,
        urlParams,
        setUrlParams,
    } = useDashboardParams();

    const pesananList = useMemo<Pesanan[]>(() => {
        if (!pesanan) {
            return [];
        }

        if (Array.isArray(pesanan)) {
            return pesanan;
        }

        return Array.isArray(pesanan.data) ? pesanan.data : [];
    }, [pesanan]);

    const sortSah = [
        'tanggal_desc',
        'tanggal_asc',
        'total_harga_desc',
        'total_harga_asc',
        'jumlah_desc',
    ];
    const defaultSort = 'tanggal_desc';
    const sortBy = urlSort && sortSah.includes(urlSort) ? urlSort : defaultSort;

    const setSortBy = (sort: string) => {
        setUrlParams({
            sort: sort === defaultSort ? null : sort,
            page: null,
        });
    };

    const urlKecamatan = urlParams.get('kecamatan');
    const filterKecamatan = urlKecamatan || 'all';

    const setFilterKecamatan = (kecId: string) => {
        setUrlParams({
            kecamatan: kecId === 'all' ? null : kecId,
            page: null,
        });
    };

    const peranSah = [
        'all',
        USER_ROLES.SUPER_ADMIN,
        USER_ROLES.ADMIN_PUSAT,
        USER_ROLES.ADMIN_CHAPTER,
    ];
    const urlPeran = urlParams.get('role');
    const filterPeran =
        urlPeran && peranSah.includes(urlPeran) ? urlPeran : 'all';

    const setFilterPeran = (peran: string) => {
        setUrlParams({
            role: peran === 'all' ? null : peran,
            page: null,
        });
    };

    const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
    const [detailPesanan, setDetailPesanan] = useState<Pesanan | null>(() => {
        if (!urlId) {
            return null;
        }

        return pesananList.find((p) => p.id === urlId) || null;
    });

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = pesananList.find((p) => p.id === urlId);

            if (found) {
                setDetailPesanan(found);
            }
        }
    }

    // Daftar kecamatan unik untuk dropdown filter
    const daftarOpsiKecamatan = useMemo<Kecamatan[]>(() => {
        const map = new Map<string, Kecamatan>();

        for (const k of kecamatans) {
            if (k?.id) {
                map.set(k.id, k);
            }
        }

        for (const p of pesananList) {
            for (const d of p.detail_pesanan ?? []) {
                const k = d.produk_katalog?.kecamatan;

                if (k?.id && !map.has(k.id)) {
                    map.set(k.id, k);
                }
            }
        }

        return Array.from(map.values()).sort((a, b) =>
            cleanKecamatan(a.nama).localeCompare(cleanKecamatan(b.nama)),
        );
    }, [kecamatans, pesananList]);

    // Kalkulasi statistik (mengutamakan prop stats global dari backend, fallback ke pesananList)
    const computedStats = useMemo<PesananStats>(() => {
        if (stats) {
            return stats;
        }

        let totalVolumeKg = 0;
        let totalBibitBatang = 0;
        let totalNilai = 0;

        for (const item of pesananList) {
            totalNilai += Number(item.total_harga || 0);
            const kuantitas = hitungKuantitasPesanan(item);
            totalVolumeKg += kuantitas.totalKg;
            totalBibitBatang += kuantitas.totalBatang;
        }

        const siapPesan = katalogTersedia.filter(
            (k) => Number(k.stok || 0) > 0,
        ).length;

        return {
            total_pesanan: pesananList.length,
            total_nilai_pesanan: totalNilai,
            total_volume_kg: totalVolumeKg,
            total_bibit_batang: totalBibitBatang,
            katalog_siap_pesan: siapPesan,
        };
    }, [stats, pesananList, katalogTersedia]);

    // Penyaringan & Pengurutan
    const filteredPesanan = useMemo(() => {
        let list = pesananList;

        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();

            list = list.filter((item) => {
                const details = item.detail_pesanan ?? [];
                const matchId = item.id.toLowerCase().includes(q);
                const matchPembuat =
                    (item.pembuat?.nama ?? '').toLowerCase().includes(q) ||
                    (item.pembuat?.email ?? '').toLowerCase().includes(q);
                const matchDetail = details.some((d) => {
                    const namaProduk =
                        d.produk_katalog?.jenis_produk?.nama_jenis?.toLowerCase() ??
                        '';
                    const namaKecamatan =
                        d.produk_katalog?.kecamatan?.nama?.toLowerCase() ?? '';

                    return namaProduk.includes(q) || namaKecamatan.includes(q);
                });

                return matchId || matchPembuat || matchDetail;
            });
        }

        if (filterKecamatan !== 'all') {
            list = list.filter((item) =>
                (item.detail_pesanan ?? []).some(
                    (d) =>
                        d.produk_katalog?.kecamatan?.id === filterKecamatan ||
                        d.produk_katalog?.kecamatan_id === filterKecamatan,
                ),
            );
        }

        if (filterPeran !== 'all') {
            list = list.filter((item) => item.pembuat?.role === filterPeran);
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'tanggal_asc':
                sorted.sort(
                    (a, b) =>
                        new Date(a.created_at).getTime() -
                        new Date(b.created_at).getTime(),
                );
                break;
            case 'total_harga_desc':
                sorted.sort(
                    (a, b) =>
                        Number(b.total_harga || 0) - Number(a.total_harga || 0),
                );
                break;
            case 'total_harga_asc':
                sorted.sort(
                    (a, b) =>
                        Number(a.total_harga || 0) - Number(b.total_harga || 0),
                );
                break;
            case 'jumlah_desc':
                sorted.sort(
                    (a, b) =>
                        hitungKuantitasPesanan(b).totalFisik -
                        hitungKuantitasPesanan(a).totalFisik,
                );
                break;
            case 'tanggal_desc':
            default:
                sorted.sort(
                    (a, b) =>
                        new Date(b.created_at).getTime() -
                        new Date(a.created_at).getTime(),
                );
                break;
        }

        return withFocusRow(pesananList, sorted, urlId);
    }, [pesananList, searchQuery, filterKecamatan, filterPeran, sortBy, urlId]);

    const chipsSaring = useMemo<PenyaringAktif[]>(() => {
        const list: PenyaringAktif[] = [];

        if (filterKecamatan !== 'all') {
            const kec = daftarOpsiKecamatan.find(
                (k) => k.id === filterKecamatan,
            );
            list.push({
                kunci: 'kecamatan',
                label: 'Kecamatan',
                nilai: kec ? `Kec. ${cleanKecamatan(kec.nama)}` : null,
                onLepas: () => setUrlParams({ kecamatan: null, page: null }),
            });
        }

        if (filterPeran !== 'all') {
            list.push({
                kunci: 'role',
                label: 'Peran',
                nilai: formatRole(filterPeran),
                onLepas: () => setUrlParams({ role: null, page: null }),
            });
        }

        return list;
    }, [filterKecamatan, daftarOpsiKecamatan, filterPeran, setUrlParams]);

    const handleExport = () => {
        const headers = [
            'Pesanan',
            'Dibuat Oleh',
            'Asal Pasokan',
            'Kuantitas',
            'Total Harga',
        ];
        const rows = filteredPesanan.map((item) => {
            const details = item.detail_pesanan ?? [];
            const ringkasanProduk = details
                .map(
                    (d) =>
                        d.produk_katalog?.jenis_produk?.nama_jenis ??
                        'Produk Katalog',
                )
                .join(', ');
            const kecamatanSet = Array.from(
                new Set(
                    details
                        .map((d) => d.produk_katalog?.kecamatan?.nama)
                        .filter((n): n is string => Boolean(n))
                        .map((n) => `Kec. ${cleanKecamatan(n)}`),
                ),
            ).join(', ');
            const kuantitas = hitungKuantitasPesanan(item);

            return [
                `${ringkasanProduk || 'Pesanan'} (#${item.id.slice(0, 8)})`,
                item.pembuat?.nama || '-',
                kecamatanSet || 'Lintas Kecamatan',
                kuantitas.teksUtama,
                formatRupiah(item.total_harga),
            ];
        });

        exportToCsv('data_pesanan', headers, rows);
    };

    // 5 Kolom Data + Kolom Aksi (Lebar Baku: ['28%', '22%', '20%', '12%', '18%', '100px'])
    const columns: TableColumn<Pesanan>[] = [
        {
            key: 'pesanan',
            label: 'Pesanan',
            width: '28%',
            render: (item) => {
                const details = item.detail_pesanan ?? [];
                const detailUtama = details[0];
                const jenisUtama = detailUtama?.produk_katalog?.jenis_produk;
                const namaUtama =
                    jenisUtama?.nama_jenis ?? 'Pesanan Produk Katalog';
                const kodePendek = `#${item.id.slice(0, 8)}`;

                return (
                    <div className="flex min-w-0 items-center gap-2.5 py-1">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground">
                            <ShoppingBag className="size-3.5" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-1.5">
                                <p className="truncate font-semibold text-foreground">
                                    {jenisUtama ? (
                                        <EntityLink
                                            kind={ENTITY_KIND.JENIS_PRODUK}
                                            id={jenisUtama.id}
                                        >
                                            {namaUtama}
                                        </EntityLink>
                                    ) : (
                                        namaUtama
                                    )}
                                </p>
                                <PesananItemsPreview
                                    item={item}
                                    onViewDetail={setDetailPesanan}
                                />
                            </div>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                <span
                                    className="font-mono text-[10px]"
                                    title={item.id}
                                >
                                    {kodePendek}
                                </span>
                                <span>•</span>
                                <span className="tabular-nums">
                                    {formatTanggalTabel(item.created_at)}
                                </span>
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'dibuat_oleh',
            label: 'Dibuat Oleh',
            width: '22%',
            render: (item) => {
                const pembuat = item.pembuat;
                const chapter = pembuat?.chapter_pasar;

                return (
                    <div className="min-w-0 py-1">
                        <p className="truncate font-semibold text-foreground">
                            {pembuat ? (
                                <EntityLink
                                    kind={ENTITY_KIND.ADMIN}
                                    id={pembuat.id}
                                >
                                    {pembuat.nama}
                                </EntityLink>
                            ) : (
                                '-'
                            )}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {pembuat?.role ? formatRole(pembuat.role) : '-'}
                            {chapter && (
                                <>
                                    {' • '}
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={chapter.id}
                                    >
                                        {formatNamaChapter(chapter.nama)}
                                    </EntityLink>
                                </>
                            )}
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'asal_pasokan',
            label: 'Asal Pasokan',
            width: '20%',
            render: (item) => {
                const details = item.detail_pesanan ?? [];
                const kecMap = new Map<string, Kecamatan>();

                for (const d of details) {
                    const kec = d.produk_katalog?.kecamatan;

                    if (kec?.id && !kecMap.has(kec.id)) {
                        kecMap.set(kec.id, kec);
                    }
                }

                const daftarKec = Array.from(kecMap.values());
                const kecPertama = daftarKec[0];
                const kecKedua = daftarKec[1];
                const chapterPertama = kecPertama?.chapter_pasar;

                return (
                    <div className="min-w-0 py-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                            <p className="truncate font-semibold text-foreground">
                                {kecPertama ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.KECAMATAN}
                                        id={kecPertama.id}
                                    >
                                        Kec. {cleanKecamatan(kecPertama.nama)}
                                    </EntityLink>
                                ) : (
                                    <span className="font-normal text-muted-foreground">
                                        Lintas Kecamatan
                                    </span>
                                )}
                            </p>
                            <PesananKecamatanPreview
                                daftarKecamatan={daftarKec}
                                item={item}
                                onViewDetail={setDetailPesanan}
                                displayedCount={2}
                                variant="label"
                            />
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {kecKedua ? (
                                <EntityLink
                                    kind={ENTITY_KIND.KECAMATAN}
                                    id={kecKedua.id}
                                >
                                    Kec. {cleanKecamatan(kecKedua.nama)}
                                </EntityLink>
                            ) : chapterPertama ? (
                                <EntityLink
                                    kind={ENTITY_KIND.CHAPTER}
                                    id={chapterPertama.id}
                                >
                                    {formatNamaChapter(chapterPertama.nama)}
                                </EntityLink>
                            ) : (
                                'Wilayah Katalog'
                            )}
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'kuantitas',
            label: 'Kuantitas',
            width: '12%',
            render: (item) => {
                const details = item.detail_pesanan ?? [];
                const kuantitas = hitungKuantitasPesanan(item);

                return (
                    <div className="py-1 tabular-nums">
                        <p className="font-semibold text-foreground">
                            {kuantitas.teksUtama}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {details.length.toLocaleString('id-ID')} Jenis
                            Produk
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'total_harga',
            label: 'Total Harga',
            width: '18%',
            render: (item) => {
                const details = item.detail_pesanan ?? [];
                const ringkasanHarga = hitungRingkasanHargaSatuan(details);

                return (
                    <div className="py-1 tabular-nums">
                        <p className="font-semibold text-foreground">
                            {formatRupiah(item.total_harga)}
                        </p>
                        <p
                            className="mt-0.5 truncate text-[11px] text-muted-foreground"
                            title={ringkasanHarga.labelTabel}
                        >
                            {ringkasanHarga.labelTabel}
                        </p>
                    </div>
                );
            },
        },
        {
            key: 'actions',
            label: 'Aksi',
            align: 'right',
            width: '100px',
            render: (item) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailPesanan(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Pesanan"
                        aria-label="Lihat Rincian Pesanan"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    const itemsPerPage = 8;
    const totalItems = filteredPesanan.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(
        Math.max(1, tableParams.page ?? 1),
        totalPages,
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedPesanan = useMemo(
        () => filteredPesanan.slice(startIndex, startIndex + itemsPerPage),
        [filteredPesanan, startIndex, itemsPerPage],
    );

    const renderGridCards = () => (
        <div className="flex flex-col gap-4">
            <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPesanan.length === 0 ? (
                    <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                        {pesananList.length === 0
                            ? 'Belum ada pesanan terdaftar.'
                            : 'Tidak ada data sesuai pencarian.'}
                    </div>
                ) : (
                    paginatedPesanan.map((item) => (
                        <PesananCard
                            key={item.id}
                            item={item}
                            isFocused={urlId === item.id}
                            onViewDetail={(selected) =>
                                setDetailPesanan(selected)
                            }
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

    const volumeTerpesanTeks = formatStok(
        computedStats.total_volume_kg,
        'berat',
    );
    const unitVolumeTambahan =
        computedStats.total_bibit_batang > 0
            ? `+ ${computedStats.total_bibit_batang.toLocaleString('id-ID')} Batang`
            : undefined;

    const opsiKecamatanSelect = useMemo(
        () => [
            { value: 'all', label: 'Semua Kecamatan' },
            ...daftarOpsiKecamatan.map((k) => ({
                value: k.id,
                label: `Kec. ${cleanKecamatan(k.nama)}`,
            })),
        ],
        [daftarOpsiKecamatan],
    );

    const opsiPeranSelect = [
        { value: 'all', label: 'Semua Peran' },
        { value: USER_ROLES.SUPER_ADMIN, label: 'Super Admin' },
        { value: USER_ROLES.ADMIN_PUSAT, label: 'Admin Pusat' },
        { value: USER_ROLES.ADMIN_CHAPTER, label: 'Admin Chapter' },
    ];

    const opsiSortSelect = [
        { value: 'tanggal_desc', label: 'Pesanan Terbaru' },
        { value: 'tanggal_asc', label: 'Pesanan Terlama' },
        { value: 'total_harga_desc', label: 'Nilai Tertinggi' },
        { value: 'total_harga_asc', label: 'Nilai Terendah' },
        { value: 'jumlah_desc', label: 'Kuantitas Terbanyak' },
    ];

    return (
        <DashboardLayout master={{ kecamatans }}>
            <Head title="Data Pesanan - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Data Pesanan
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Daftar transaksi pemesanan produk katalog dan
                            distribusi pasokan di Banyumas.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => setIsCreateDrawerOpen(true)}
                        className="shrink-0 gap-1.5 font-semibold"
                    >
                        <Plus className="size-3.5" />
                        <span>Tambah Pesanan</span>
                    </Button>
                </div>

                {/* 2. Bento Grid 4 Kartu Metrik Simetris */}
                <div className="hidden grid-cols-2 gap-2 sm:grid sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Pesanan"
                        value={computedStats.total_pesanan}
                        unit="Pesanan"
                        icon={ShoppingBag}
                    />
                    <StatCard
                        title="Volume Terpesan"
                        value={volumeTerpesanTeks}
                        unit={unitVolumeTambahan}
                        icon={Package}
                    />
                    <StatCard
                        title="Total Nilai Pesanan"
                        value={formatRupiah(computedStats.total_nilai_pesanan)}
                        icon={Wallet}
                    />
                    <StatCard
                        title="Katalog Siap Pesan"
                        value={computedStats.katalog_siap_pesan}
                        unit="Jenis Produk"
                        icon={Sprout}
                        href="/dashboard/produk-katalog"
                    />
                </div>

                {/* 3. Unified Data Toolbar (Desktop) */}
                <div className="hidden items-center justify-between gap-2.5 md:flex">
                    <div className="flex min-w-0 items-center gap-2">
                        {/* Search Bar */}
                        <div className="relative flex h-8.5 w-48 items-center xl:w-56">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari pesanan atau pembuat..."
                                aria-label="Cari pesanan atau pembuat"
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Kecamatan Pasokan */}
                        <SearchableSelect
                            value={filterKecamatan}
                            onChange={setFilterKecamatan}
                            options={opsiKecamatanSelect}
                            size="sm"
                            clearable={false}
                            className="w-40 xl:w-44"
                            placeholder="Semua Kecamatan"
                        />

                        {/* Filter Peran Pembuat */}
                        <SearchableSelect
                            value={filterPeran}
                            onChange={setFilterPeran}
                            options={opsiPeranSelect}
                            size="sm"
                            clearable={false}
                            className="w-36 xl:w-40"
                            placeholder="Semua Peran"
                        />

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={opsiSortSelect}
                            size="sm"
                            clearable={false}
                            className="w-40 xl:w-44"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExport}
                            disabled={filteredPesanan.length === 0}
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

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari pesanan atau pembuat..."
                    filters={[
                        {
                            id: 'kecamatan',
                            label: 'Kecamatan Pasokan',
                            value: filterKecamatan,
                            onChange: setFilterKecamatan,
                            options: opsiKecamatanSelect,
                        },
                        {
                            id: 'peran',
                            label: 'Peran Pembuat',
                            value: filterPeran,
                            onChange: setFilterPeran,
                            options: opsiPeranSelect,
                        },
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={opsiSortSelect}
                    onReset={() => {
                        setFilterKecamatan('all');
                        setFilterPeran('all');
                        setSortBy('tanggal_desc');
                    }}
                />

                <ActiveFilterChips saring={chipsSaring} />
                <FocusTargetNotice urlId={urlId} sumber={pesananList} />

                {/* 4. Main Presentation: Dual-Mode on Desktop, Always Grid on Mobile */}
                {viewMode === 'table' ? (
                    <>
                        <div className="hidden md:block">
                            <DataTable
                                columns={columns}
                                data={filteredPesanan}
                                hideSearch={true}
                                itemsPerPage={itemsPerPage}
                                emptyMessage={
                                    pesananList.length === 0
                                        ? 'Belum ada pesanan terdaftar.'
                                        : 'Tidak ada data sesuai pencarian.'
                                }
                                {...tableParams}
                            />
                        </div>
                        <div className="md:hidden">{renderGridCards()}</div>
                    </>
                ) : (
                    renderGridCards()
                )}
            </div>

            {/* Side Drawer Pembuatan Pesanan */}
            <PesananDrawer
                isOpen={isCreateDrawerOpen}
                onClose={() => setIsCreateDrawerOpen(false)}
                katalogTersedia={katalogTersedia}
            />

            {/* Side Drawer Rincian Pesanan */}
            <PesananDetailDrawer
                isOpen={Boolean(detailPesanan)}
                onClose={() => {
                    setDetailPesanan(null);

                    if (urlId) {
                        setUrlParams({ id: null });
                    }
                }}
                pesanan={detailPesanan}
            />
        </DashboardLayout>
    );
}
