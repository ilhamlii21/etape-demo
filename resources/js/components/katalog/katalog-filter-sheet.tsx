import { ArrowUpDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo } from 'react';
import {
    OPSI_URUTAN,
    URUTAN_BAWAAN,
} from '@/components/katalog/katalog-toolbar';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { cleanKecamatan, cn } from '@/lib/utils';
import type { Bidang, ChapterPasar, KategoriProduk } from '@/types/dashboard';

const NILAI_SEMUA = 'all';

/** Sub Bidang yang tersedia untuk Bidang terpilih (atau seluruhnya). */
export function subBidangTersedia(
    bidang: Bidang[],
    bidangId?: string,
): NonNullable<Bidang['sub_bidang']> {
    const sumber = bidangId ? bidang.filter((b) => b.id === bidangId) : bidang;

    return sumber.flatMap((b) => b.sub_bidang ?? []);
}

/** Kategori Produk yang tersedia untuk Sub Bidang terpilih (atau seluruhnya). */
export function kategoriTersedia(
    bidang: Bidang[],
    bidangId?: string,
    subBidangId?: string,
): KategoriProduk[] {
    const daftar = subBidangTersedia(bidang, bidangId);

    return daftar
        .filter((sb) => (subBidangId ? sb.id === subBidangId : true))
        .flatMap((sb) => sb.kategori_produk ?? []);
}

/** Deretan pil pilihan tunggal yang dapat dilepas dengan menekan ulang. */
function PilPilihan({
    label,
    opsi,
    nilai,
    onPilih,
}: {
    label: string;
    opsi: { id: string; nama: string }[];
    nilai?: string;
    onPilih: (id: string | null) => void;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {label}
            </span>

            <div className="flex flex-wrap gap-1.5">
                {opsi.map((item) => {
                    const aktif = nilai === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={aktif}
                            onClick={() => onPilih(aktif ? null : item.id)}
                            className={cn(
                                'touch-target rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                                aktif
                                    ? 'border-primary bg-primary/10 font-semibold text-primary'
                                    : 'border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                            )}
                        >
                            {item.nama}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export interface PanelSaringProps {
    filters: Record<string, string | undefined>;
    chapterPasar: ChapterPasar[];
    bidang: Bidang[];
    onUbah: (perubahan: Record<string, string | null>) => void;
    onReset: () => void;
    urutan?: string;
    onUrutkan?: (nilai: string) => void;
    bidangAktif?: string;
    onPilihBidang?: (id?: string) => void;
    jumlahSaringAktif?: number;
    onTutup?: () => void;
}

/**
 * Isi panel saring dan urutan terpadu untuk layar mobile.
 * Dirancang agar mudah dioperasikan dengan satu tangan dan memberikan visual yang tertata rapi.
 */
export function PanelSaring({
    filters,
    chapterPasar,
    bidang,
    onUbah,
    onReset,
    urutan = URUTAN_BAWAAN,
    onUrutkan,
    bidangAktif,
    onPilihBidang,
    jumlahSaringAktif = 0,
    onTutup,
}: PanelSaringProps) {
    const daftarKecamatan = useMemo(() => {
        if (filters.chapter_pasar_id) {
            return (
                chapterPasar.find((cp) => cp.id === filters.chapter_pasar_id)
                    ?.kecamatan ?? []
            );
        }

        return chapterPasar.flatMap((cp) => cp.kecamatan ?? []);
    }, [chapterPasar, filters.chapter_pasar_id]);

    const daftarSubBidang = useMemo(
        () => subBidangTersedia(bidang, filters.bidang_id),
        [bidang, filters.bidang_id],
    );

    const daftarKategori = useMemo(
        () =>
            kategoriTersedia(bidang, filters.bidang_id, filters.sub_bidang_id),
        [bidang, filters.bidang_id, filters.sub_bidang_id],
    );

    return (
        <div className="flex flex-col gap-5 py-3">
            {/* 1. Urutkan Stok (Segment Tombol Cepat) */}
            {onUrutkan && (
                <div className="flex flex-col gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <ArrowUpDown className="size-3 text-primary" />
                        <span>Urutan Stok</span>
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border/70 bg-muted/30 p-1">
                        {OPSI_URUTAN.map((opt) => {
                            const aktif = urutan === opt.value;

                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => onUrutkan(opt.value)}
                                    className={cn(
                                        'touch-target rounded-md py-1.5 text-center text-xs font-medium transition-colors',
                                        aktif
                                            ? 'bg-card font-semibold text-primary shadow-xs'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 2. Bidang Pertanian */}
            {onPilihBidang && (
                <div className="flex flex-col gap-2 border-t border-border/60 pt-4">
                    <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        Bidang Pertanian
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            onClick={() => onPilihBidang(undefined)}
                            className={cn(
                                'touch-target rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                                !bidangAktif
                                    ? 'border-primary bg-primary/10 font-semibold text-primary'
                                    : 'border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                            )}
                        >
                            Semua Bidang
                        </button>
                        {bidang.map((b) => {
                            const aktif = bidangAktif === b.id;

                            return (
                                <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => onPilihBidang(b.id)}
                                    className={cn(
                                        'touch-target rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                                        aktif
                                            ? 'border-primary bg-primary/10 font-semibold text-primary'
                                            : 'border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                                    )}
                                >
                                    {b.nama_bidang}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 3. Wilayah Pasokan */}
            <div className="flex flex-col gap-3 border-t border-border/60 pt-4">
                <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Wilayah Pasokan
                </span>

                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">
                        Chapter Pasar
                    </span>
                    <SearchableSelect
                        value={filters.chapter_pasar_id || NILAI_SEMUA}
                        onChange={(val) =>
                            onUbah({
                                chapter_pasar_id:
                                    val === NILAI_SEMUA || !val ? null : val,
                                kecamatan_id: null,
                            })
                        }
                        options={[
                            {
                                value: NILAI_SEMUA,
                                label: 'Semua Chapter Pasar',
                            },
                            ...chapterPasar.map((cp) => ({
                                value: cp.id,
                                label: cp.nama,
                                sublabel: `${cp.kecamatan?.length ?? 0} Kecamatan`,
                            })),
                        ]}
                        size="sm"
                        clearable={false}
                        placeholder="Semua Chapter Pasar"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">
                        Kecamatan
                    </span>
                    {daftarKecamatan.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                            Tidak ada Kecamatan pada Chapter Pasar terpilih.
                        </p>
                    ) : (
                        <SearchableSelect
                            value={filters.kecamatan_id || NILAI_SEMUA}
                            onChange={(val) =>
                                onUbah({
                                    kecamatan_id:
                                        val === NILAI_SEMUA || !val
                                            ? null
                                            : val,
                                })
                            }
                            options={[
                                {
                                    value: NILAI_SEMUA,
                                    label: 'Semua Kecamatan',
                                },
                                ...daftarKecamatan.map((k) => ({
                                    value: k.id,
                                    label: cleanKecamatan(k.nama),
                                    sublabel: k.chapter_pasar?.nama,
                                })),
                            ]}
                            size="sm"
                            clearable={false}
                            placeholder="Semua Kecamatan"
                        />
                    )}
                </div>
            </div>

            {/* 4. Sub Bidang & Kategori Produk */}
            {daftarSubBidang.length > 0 && (
                <div className="border-t border-border/60 pt-4">
                    <PilPilihan
                        label="Sub Bidang"
                        opsi={daftarSubBidang.map((sb) => ({
                            id: sb.id,
                            nama: sb.nama_sub_bidang,
                        }))}
                        nilai={filters.sub_bidang_id}
                        onPilih={(id) =>
                            onUbah({
                                sub_bidang_id: id,
                                kategori_produk_id: null,
                            })
                        }
                    />
                </div>
            )}

            {daftarKategori.length > 0 && (
                <div className="border-t border-border/60 pt-4">
                    <PilPilihan
                        label="Kategori Produk"
                        opsi={daftarKategori.map((k) => ({
                            id: k.id,
                            nama: k.nama_kategori,
                        }))}
                        nilai={filters.kategori_produk_id}
                        onPilih={(id) => onUbah({ kategori_produk_id: id })}
                    />
                </div>
            )}

            {/* 5. Sticky Footer Aksi */}
            <div className="sticky bottom-0 -mx-4 mt-2 -mb-3 flex items-center justify-between gap-3 border-t border-border/80 bg-card/95 p-4 backdrop-blur-md">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onReset}
                    disabled={jumlahSaringAktif === 0}
                    className="gap-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                    <RotateCcw className="size-3.5" />
                    <span>Batal Saring</span>
                </Button>

                {onTutup && (
                    <Button
                        type="button"
                        size="sm"
                        onClick={onTutup}
                        className="px-5 text-xs font-semibold"
                    >
                        Terapkan
                    </Button>
                )}
            </div>
        </div>
    );
}

export interface KatalogFilterSheetProps extends PanelSaringProps {
    terbuka: boolean;
    onUbahTerbuka: (terbuka: boolean) => void;
}

/**
 * Laci saring dan urutan terpadu untuk tampilan mobile / tablet.
 */
export function KatalogFilterSheet({
    terbuka,
    onUbahTerbuka,
    ...panel
}: KatalogFilterSheetProps) {
    return (
        <Sheet open={terbuka} onOpenChange={onUbahTerbuka}>
            <SheetContent
                side="bottom"
                className="safe-bottom max-h-[85vh] sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-full sm:max-w-md sm:rounded-none sm:border-t-0 sm:border-l"
            >
                <SheetHeader className="border-b border-border/60 pb-3">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal className="size-4 text-primary" />
                        <SheetTitle className="text-sm font-bold">
                            Saring & Urutkan
                        </SheetTitle>
                    </div>
                    <SheetDescription className="sr-only">
                        Pilih lokasi, klasifikasi, dan urutan untuk mempersempit
                        daftar katalog.
                    </SheetDescription>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
                    <PanelSaring
                        {...panel}
                        onTutup={() => onUbahTerbuka(false)}
                    />
                </div>
            </SheetContent>
        </Sheet>
    );
}

export default KatalogFilterSheet;
