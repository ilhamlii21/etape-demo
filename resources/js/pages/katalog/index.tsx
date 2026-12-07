import { Head } from '@inertiajs/react';
import {
    MapPin,
    Package,
    RotateCcw,
    SlidersHorizontal,
    Sprout,
    Store,
    X,
} from 'lucide-react';
import { useCallback, useMemo, useState, useTransition } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import { KatalogEmpty } from '@/components/katalog/katalog-empty';
import { KatalogFilterSheet } from '@/components/katalog/katalog-filter-sheet';
import { KatalogPagination } from '@/components/katalog/katalog-pagination';
import {
    KatalogSidebar,
    KolomCariSidebar,
} from '@/components/katalog/katalog-sidebar';
import { URUTAN_BAWAAN } from '@/components/katalog/katalog-toolbar';
import { BarisProduk, KartuProduk } from '@/components/katalog/produk-card';
import {
    PARAM_PAGE,
    PARAM_PER_PAGE,
    PARAM_SEARCH,
    PARAM_SORT,
    PARAM_VIEW,
} from '@/constants/params';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { cleanKecamatan, cn } from '@/lib/utils';
import type { Bidang, ChapterPasar, ProdukKatalog } from '@/types/dashboard';

interface KatalogPaginationData {
    total: number;
    perHalaman: number;
    halamanSekarang: number;
    halamanTerakhir: number;
}

interface KatalogRingkasan {
    totalProduk: number;
    totalJenisProduk: number;
    totalChapterPasar: number;
    totalKecamatan: number;
}

interface KatalogIndexProps {
    produk?: ProdukKatalog[];
    pagination?: KatalogPaginationData;
    ringkasan?: KatalogRingkasan;
    chapterPasar?: ChapterPasar[];
    bidang?: Bidang[];
    filters?: Record<string, string | undefined>;
}

export interface ChipAktif {
    kunci: string;
    label: string;
    onLepas: () => void;
}

/** Kunci saring yang tampil sebagai chip dan dibersihkan oleh `Batal Saring`. */
const KUNCI_SARING = [
    'bidang_id',
    'sub_bidang_id',
    'kategori_produk_id',
    'chapter_pasar_id',
    'kecamatan_id',
] as const;

const PER_HALAMAN_BAWAAN = 24;

/**
 * Kepala katalog: judul tersembunyi untuk aksesibilitas,
 * dan 4 kartu metrik simetris (disembunyikan di mobile agar langsung ke produk).
 */
function KepalaKatalog({ ringkasan }: { ringkasan: KatalogRingkasan }) {
    return (
        <header>
            <h1 className="sr-only">Katalog</h1>

            {/* StatCard disembunyikan di mobile (< sm) sesuai permintaan */}
            <div className="hidden grid-cols-2 gap-2 sm:grid sm:grid-cols-4 sm:gap-3">
                <StatCard
                    title="Total Produk Katalog"
                    value={ringkasan.totalProduk}
                    unit="Produk"
                    icon={Package}
                />
                <StatCard
                    title="Jenis Produk"
                    value={ringkasan.totalJenisProduk}
                    unit="Jenis"
                    icon={Sprout}
                />
                <StatCard
                    title="Chapter Pasar"
                    value={ringkasan.totalChapterPasar}
                    unit="Chapter"
                    icon={Store}
                />
                <StatCard
                    title="Cakupan Wilayah"
                    value={ringkasan.totalKecamatan}
                    unit="Kecamatan"
                    icon={MapPin}
                />
            </div>
        </header>
    );
}

export default function KatalogIndex({
    produk = [],
    pagination = {
        total: 0,
        perHalaman: PER_HALAMAN_BAWAAN,
        halamanSekarang: 1,
        halamanTerakhir: 1,
    },
    ringkasan = {
        totalProduk: 0,
        totalJenisProduk: 0,
        totalChapterPasar: 0,
        totalKecamatan: 0,
    },
    chapterPasar = [],
    bidang = [],
    filters = {},
}: KatalogIndexProps) {
    const { setUrlParams } = useDashboardParams();
    const [isPending, startTransition] = useTransition();
    const [isSaringTerbuka, setIsSaringTerbuka] = useState(false);

    const tampilan = filters[PARAM_VIEW] === 'list' ? 'list' : 'grid';

    const ubahSaring = useCallback(
        (perubahan: Record<string, string | null>) => {
            startTransition(() => {
                setUrlParams({
                    [PARAM_PAGE]: null,
                    ...perubahan,
                });
            });
        },
        [setUrlParams],
    );

    const resetSaring = () => {
        setIsSaringTerbuka(false);
        startTransition(() => {
            setUrlParams({
                [PARAM_SEARCH]: null,
                [PARAM_SORT]: null,
                [PARAM_PAGE]: null,
                ...Object.fromEntries(KUNCI_SARING.map((k) => [k, null])),
            });
        });
    };

    const chips: ChipAktif[] = useMemo(() => {
        const cariLabel = (kunci: string, nilai: string): string | null => {
            if (kunci === 'bidang_id') {
                return bidang.find((b) => b.id === nilai)?.nama_bidang ?? null;
            }

            if (kunci === 'sub_bidang_id') {
                return (
                    bidang
                        .flatMap((b) => b.sub_bidang ?? [])
                        .find((sb) => sb.id === nilai)?.nama_sub_bidang ?? null
                );
            }

            if (kunci === 'kategori_produk_id') {
                return (
                    bidang
                        .flatMap((b) =>
                            (b.sub_bidang ?? []).flatMap(
                                (sb) => sb.kategori_produk ?? [],
                            ),
                        )
                        .find((k) => k.id === nilai)?.nama_kategori ?? null
                );
            }

            if (kunci === 'chapter_pasar_id') {
                return chapterPasar.find((cp) => cp.id === nilai)?.nama ?? null;
            }

            if (kunci === 'kecamatan_id') {
                const kecamatan = chapterPasar
                    .flatMap((cp) => cp.kecamatan ?? [])
                    .find((k) => k.id === nilai);

                return kecamatan ? cleanKecamatan(kecamatan.nama) : null;
            }

            return null;
        };

        const daftar: ChipAktif[] = [];

        if (filters[PARAM_SEARCH]) {
            daftar.push({
                kunci: PARAM_SEARCH,
                label: `Cari: ${filters[PARAM_SEARCH]}`,
                onLepas: () => ubahSaring({ [PARAM_SEARCH]: null }),
            });
        }

        for (const kunci of KUNCI_SARING) {
            const nilai = filters[kunci];

            if (!nilai) {
                continue;
            }

            daftar.push({
                kunci,
                label: cariLabel(kunci, nilai) ?? nilai,
                onLepas: () =>
                    ubahSaring({
                        [kunci]: null,
                        ...(kunci === 'chapter_pasar_id'
                            ? { kecamatan_id: null }
                            : {}),
                        ...(kunci === 'bidang_id'
                            ? { sub_bidang_id: null, kategori_produk_id: null }
                            : {}),
                        ...(kunci === 'sub_bidang_id'
                            ? { kategori_produk_id: null }
                            : {}),
                    }),
            });
        }

        return daftar;
    }, [bidang, chapterPasar, filters, ubahSaring]);

    // Hitung rentang nomor produk yang sedang ditampilkan
    const awal =
        pagination.total === 0
            ? 0
            : (pagination.halamanSekarang - 1) * pagination.perHalaman + 1;
    const akhir = Math.min(
        pagination.halamanSekarang * pagination.perHalaman,
        pagination.total,
    );

    return (
        <>
            <Head title="Katalog Produk Pertanian Banyumas" />

            <main className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 pb-20 sm:px-6 lg:px-8">
                {/* 1. Header & Bento Metrik (Metrik disembunyikan di mobile) */}
                <KepalaKatalog ringkasan={ringkasan} />

                {/* 2. Mobile Search & View Toggle (<1024px) */}
                <div className="flex items-center gap-2 lg:hidden">
                    <div className="flex-1">
                        <KolomCariSidebar
                            nilaiAwal={filters[PARAM_SEARCH] ?? ''}
                            onCari={(nilai) =>
                                ubahSaring({
                                    [PARAM_SEARCH]: nilai || null,
                                })
                            }
                        />
                    </div>

                    <ViewModeToggle
                        viewMode={tampilan === 'list' ? 'table' : 'grid'}
                        onChange={(mode) =>
                            ubahSaring({
                                [PARAM_VIEW]: mode === 'table' ? 'list' : null,
                            })
                        }
                    />
                </div>

                {/* 3. Tata Letak 2-Kolom (Sidebar Kiri Desktop + Konten Utama Kanan) */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    {/* Kolom Kiri: Saring & Cari Panel (Desktop >= 1024px) */}
                    <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
                        <div className="sticky top-20">
                            <KatalogSidebar
                                cari={filters[PARAM_SEARCH] ?? ''}
                                onCari={(nilai) =>
                                    ubahSaring({
                                        [PARAM_SEARCH]: nilai || null,
                                    })
                                }
                                urutan={filters[PARAM_SORT] ?? URUTAN_BAWAAN}
                                onUrutkan={(nilai) =>
                                    ubahSaring({ [PARAM_SORT]: nilai || null })
                                }
                                bidang={bidang}
                                bidangAktif={filters.bidang_id}
                                onPilihBidang={(id) =>
                                    ubahSaring({
                                        bidang_id: id ?? null,
                                        sub_bidang_id: null,
                                        kategori_produk_id: null,
                                    })
                                }
                                filters={filters}
                                chapterPasar={chapterPasar}
                                onUbah={ubahSaring}
                                onReset={resetSaring}
                                jumlahSaringAktif={chips.length}
                            />
                        </div>
                    </div>

                    {/* Kolom Kanan: Area Konten Produk */}
                    <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
                        {/* Sub-toolbar: Indikator Jumlah Bersahaja & ViewModeToggle */}
                        <div className="flex flex-col gap-2 rounded-xl border border-border/70 bg-card p-3 shadow-2xs">
                            <div className="flex items-center justify-between gap-3">
                                {/* Indikator Jumlah Data Bersahaja & Tenang (Poin 1) */}
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {pagination.total === 0 ? (
                                        '0 produk'
                                    ) : pagination.total <=
                                      pagination.perHalaman ? (
                                        <>
                                            Menampilkan {pagination.total}{' '}
                                            produk
                                        </>
                                    ) : (
                                        <>
                                            Menampilkan {awal}–{akhir} dari{' '}
                                            {pagination.total} produk
                                        </>
                                    )}
                                </span>

                                <div className="hidden items-center gap-2 lg:flex">
                                    <ViewModeToggle
                                        viewMode={
                                            tampilan === 'list'
                                                ? 'table'
                                                : 'grid'
                                        }
                                        onChange={(mode) =>
                                            ubahSaring({
                                                [PARAM_VIEW]:
                                                    mode === 'table'
                                                        ? 'list'
                                                        : null,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Keping Saring Aktif */}
                            {chips.length > 0 && (
                                <div className="flex animate-in flex-wrap items-center gap-1.5 border-t border-border/50 pt-2 duration-150 fade-in">
                                    {chips.map((chip) => (
                                        <span
                                            key={chip.kunci}
                                            className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border/70 bg-muted/50 px-2.5 text-xs text-muted-foreground"
                                        >
                                            <span>{chip.label}</span>
                                            <button
                                                type="button"
                                                onClick={chip.onLepas}
                                                aria-label={`Lepas saring ${chip.label}`}
                                                className="flex size-4 items-center justify-center rounded-full transition-colors hover:text-foreground"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </span>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={resetSaring}
                                        className="touch-target flex items-center gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        <RotateCcw className="size-3" />
                                        <span>Batal Saring</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Wadah Hasil Produk */}
                        <div
                            className={cn(
                                'min-h-[50vh] transition-opacity duration-150',
                                isPending && 'opacity-60',
                            )}
                            aria-busy={isPending}
                        >
                            {produk.length === 0 ? (
                                <KatalogEmpty
                                    adaSaring={chips.length > 0}
                                    onBatalSaring={resetSaring}
                                />
                            ) : tampilan === 'grid' ? (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
                                    {produk.map((item) => (
                                        <KartuProduk
                                            key={item.id}
                                            item={item}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {produk.map((item) => (
                                        <BarisProduk
                                            key={item.id}
                                            item={item}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Paginasi Konsisten */}
                        {pagination.halamanTerakhir > 1 && (
                            <div className="rounded-xl border border-border/70 bg-card p-3 shadow-2xs">
                                <KatalogPagination
                                    total={pagination.total}
                                    perHalaman={pagination.perHalaman}
                                    halamanSekarang={pagination.halamanSekarang}
                                    halamanTerakhir={pagination.halamanTerakhir}
                                    onPindahHalaman={(halaman) =>
                                        startTransition(() =>
                                            setUrlParams({
                                                [PARAM_PAGE]:
                                                    halaman <= 1
                                                        ? null
                                                        : String(halaman),
                                            }),
                                        )
                                    }
                                    onUbahPerHalaman={(jumlah) =>
                                        startTransition(() =>
                                            setUrlParams({
                                                [PARAM_PER_PAGE]:
                                                    jumlah ===
                                                    PER_HALAMAN_BAWAAN
                                                        ? null
                                                        : String(jumlah),
                                                [PARAM_PAGE]: null,
                                            }),
                                        )
                                    }
                                />
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Floating Action Bar (FAB) Mobile untuk Saring & Urutkan (Poin 4 & 5: Kanan Bawah) */}
            <div className="safe-bottom fixed right-4 bottom-6 z-40 lg:hidden">
                <button
                    type="button"
                    onClick={() => setIsSaringTerbuka(true)}
                    className="touch-target flex h-10 items-center gap-2 rounded-full border border-border/90 bg-card/95 px-4 text-xs font-semibold text-foreground shadow-botanical-md backdrop-blur-md transition-all duration-150 active:scale-95"
                    aria-label="Buka Saring dan Urutkan"
                >
                    <SlidersHorizontal className="size-4 shrink-0 text-primary" />
                    <span>Saring & Urutkan</span>
                    {chips.length > 0 && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground tabular-nums shadow-xs">
                            {chips.length}
                        </span>
                    )}
                </button>
            </div>

            {/* Bottom Sheet Terpadu Saring & Urutkan Mobile (<1024px) */}
            <KatalogFilterSheet
                terbuka={isSaringTerbuka}
                onUbahTerbuka={setIsSaringTerbuka}
                filters={filters}
                chapterPasar={chapterPasar}
                bidang={bidang}
                onUbah={ubahSaring}
                onReset={resetSaring}
                urutan={filters[PARAM_SORT] ?? URUTAN_BAWAAN}
                onUrutkan={(nilai) =>
                    ubahSaring({ [PARAM_SORT]: nilai || null })
                }
                bidangAktif={filters.bidang_id}
                onPilihBidang={(id) =>
                    ubahSaring({
                        bidang_id: id ?? null,
                        sub_bidang_id: null,
                        kategori_produk_id: null,
                    })
                }
                jumlahSaringAktif={chips.length}
            />
        </>
    );
}
