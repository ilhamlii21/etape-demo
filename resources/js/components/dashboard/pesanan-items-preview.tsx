import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { Eye } from 'lucide-react';
import EntityLink from '@/components/entity-link';
import { ENTITY_KIND } from '@/constants/entity-links';
import { TIPE_JENIS_PRODUK } from '@/constants/statuses';
import { cleanKecamatan, cn } from '@/lib/utils';
import type { DetailPesanan, Kecamatan, Pesanan } from '@/types/dashboard';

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

function formatNamaChapter(nama: string): string {
    return nama.toLowerCase().startsWith('chapter') ? nama : `Chapter ${nama}`;
}

export interface RingkasanHargaSatuan {
    labelHarga: string;
    labelSub: string;
    labelTabel: string;
}

/**
 * Menghitung ringkasan harga satuan yang cerdas untuk pesanan tunggal maupun multi-produk.
 * Bila terdapat beberapa jenis produk dengan harga satuan berbeda, menampilkan rentang harga.
 */
export function hitungRingkasanHargaSatuan(
    details: DetailPesanan[],
): RingkasanHargaSatuan {
    if (details.length === 0) {
        return {
            labelHarga: '-',
            labelSub: '-',
            labelTabel: '-',
        };
    }

    const detailPertama = details[0];
    const satuanPertama = isBibitPohon(
        detailPertama?.produk_katalog?.jenis_produk?.type,
    )
        ? 'Batang'
        : 'Kg';

    if (details.length === 1) {
        const hargaTunggal = formatRupiah(detailPertama.harga_satuan);

        return {
            labelHarga: hargaTunggal,
            labelSub: `Per ${satuanPertama}`,
            labelTabel: `${hargaTunggal} / ${satuanPertama}`,
        };
    }

    const daftarHarga = details
        .map((d) => Number(d.harga_satuan ?? 0))
        .filter((n) => Number.isFinite(n) && n >= 0);

    if (daftarHarga.length === 0) {
        return {
            labelHarga: '-',
            labelSub: `${details.length.toLocaleString('id-ID')} Jenis Produk`,
            labelTabel: '-',
        };
    }

    const minHarga = Math.min(...daftarHarga);
    const maxHarga = Math.max(...daftarHarga);
    const jumlahProdukTeks = `${details.length.toLocaleString('id-ID')} Jenis Produk`;

    if (Math.round(minHarga) === Math.round(maxHarga)) {
        const hargaSeragam = formatRupiah(minHarga);

        return {
            labelHarga: hargaSeragam,
            labelSub: `Per ${satuanPertama}`,
            labelTabel: `${hargaSeragam} / ${satuanPertama}`,
        };
    }

    const rentangHarga = `${formatRupiah(minHarga)} – ${formatRupiah(maxHarga)}`;

    return {
        labelHarga: rentangHarga,
        labelSub: `Rentang ${jumlahProdukTeks}`,
        labelTabel: rentangHarga,
    };
}

export interface PesananItemsPreviewProps {
    item: Pesanan;
    onViewDetail?: (item: Pesanan) => void;
    className?: string;
}

/**
 * Pill interaktif "+N lainnya" untuk pratinjau cepat (contextual peek) rincian jenis produk pesanan
 * pada ruang sempit di sel tabel maupun header kartu grid. Scalable untuk banyak jenis produk.
 */
export function PesananItemsPreview({
    item,
    onViewDetail,
    className,
}: PesananItemsPreviewProps) {
    const details = item.detail_pesanan ?? [];
    const sisaProduk = Math.max(0, details.length - 1);

    if (sisaProduk <= 0) {
        return null;
    }

    return (
        <TooltipPrimitive.Provider delayDuration={120}>
            <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewDetail?.(item);
                        }}
                        className={cn(
                            'inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-border/80 bg-muted/50 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-muted-foreground tabular-nums transition-colors duration-150 hover:border-primary/40 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            className,
                        )}
                        aria-label={`Lihat Rincian (+${sisaProduk.toLocaleString('id-ID')} lainnya)`}
                    >
                        +{sisaProduk.toLocaleString('id-ID')} lainnya
                    </button>
                </TooltipPrimitive.Trigger>

                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        side="bottom"
                        align="start"
                        sideOffset={6}
                        collisionPadding={12}
                        onClick={(e) => e.stopPropagation()}
                        className="z-50 w-76 animate-in rounded-xl border border-border/80 bg-popover p-3 text-popover-foreground shadow-botanical-md fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
                    >
                        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                            <span className="text-xs font-bold text-foreground">
                                Rincian Jenis Produk
                            </span>
                            <span className="rounded-md border border-border/70 bg-muted/50 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground tabular-nums">
                                {details.length.toLocaleString('id-ID')} Jenis
                                Produk
                            </span>
                        </div>

                        <div className="mt-1.5 max-h-48 divide-y divide-border/50 overflow-y-auto pr-1">
                            {details.map((detail, idx) => {
                                const jenis =
                                    detail.produk_katalog?.jenis_produk;
                                const namaJenis =
                                    jenis?.nama_jenis ?? 'Produk Katalog';
                                const kecamatan =
                                    detail.produk_katalog?.kecamatan;
                                const satuan = isBibitPohon(jenis?.type)
                                    ? 'Batang'
                                    : 'Kg';
                                const jumlah = Number(detail.jumlah || 0);
                                const hargaSatuan = Number(
                                    detail.harga_satuan || 0,
                                );
                                const subtotal = jumlah * hargaSatuan;

                                return (
                                    <div
                                        key={detail.id || idx}
                                        className="flex items-start justify-between gap-2.5 py-2 first:pt-1 last:pb-1"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="shrink-0 text-[10px] font-medium text-muted-foreground tabular-nums">
                                                    {idx + 1}.
                                                </span>
                                                <span className="truncate text-xs font-semibold text-foreground">
                                                    {jenis ? (
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.JENIS_PRODUK
                                                            }
                                                            id={jenis.id}
                                                        >
                                                            {namaJenis}
                                                        </EntityLink>
                                                    ) : (
                                                        namaJenis
                                                    )}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate pl-3.5 text-[10px] text-muted-foreground">
                                                {kecamatan ? (
                                                    <EntityLink
                                                        kind={
                                                            ENTITY_KIND.KECAMATAN
                                                        }
                                                        id={kecamatan.id}
                                                    >
                                                        Kec.{' '}
                                                        {cleanKecamatan(
                                                            kecamatan.nama,
                                                        )}
                                                    </EntityLink>
                                                ) : (
                                                    'Wilayah Katalog'
                                                )}
                                                {' • '}
                                                <span className="tabular-nums">
                                                    {formatRupiah(hargaSatuan)}{' '}
                                                    / {satuan}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="shrink-0 text-right tabular-nums">
                                            <p className="text-xs font-bold text-foreground">
                                                {jumlah.toLocaleString('id-ID')}{' '}
                                                {satuan}
                                            </p>
                                            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                                                {formatRupiah(subtotal)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2">
                            <span className="text-[11px] font-semibold text-foreground tabular-nums">
                                Total: {formatRupiah(item.total_harga)}
                            </span>
                            {onViewDetail && (
                                <button
                                    type="button"
                                    onClick={() => onViewDetail(item)}
                                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-primary transition-colors hover:underline"
                                >
                                    <Eye className="size-3" />
                                    Lihat Rincian
                                </button>
                            )}
                        </div>
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}

export interface PesananKecamatanPreviewProps {
    daftarKecamatan: Kecamatan[];
    item: Pesanan;
    onViewDetail?: (item: Pesanan) => void;
    displayedCount?: number;
    variant?: 'compact' | 'label';
    className?: string;
}

/**
 * Pill interaktif "+N" / "+N lainnya" untuk pratinjau cepat kecamatan asal pasokan
 * pada pesanan lintas kecamatan.
 */
export function PesananKecamatanPreview({
    daftarKecamatan,
    item,
    onViewDetail,
    displayedCount = 1,
    variant = 'compact',
    className,
}: PesananKecamatanPreviewProps) {
    const sisaKecamatan = Math.max(0, daftarKecamatan.length - displayedCount);

    if (sisaKecamatan <= 0) {
        return null;
    }

    const labelTrigger =
        variant === 'label'
            ? `+${sisaKecamatan.toLocaleString('id-ID')} lainnya`
            : `+${sisaKecamatan.toLocaleString('id-ID')}`;

    return (
        <TooltipPrimitive.Provider delayDuration={120}>
            <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewDetail?.(item);
                        }}
                        className={cn(
                            'inline-flex shrink-0 cursor-pointer items-center rounded-md border border-border/80 bg-muted/50 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-muted-foreground tabular-nums transition-colors duration-150 hover:border-primary/40 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            className,
                        )}
                        aria-label={`Lihat Rincian Kecamatan (${daftarKecamatan.length.toLocaleString('id-ID')} Kecamatan)`}
                    >
                        {labelTrigger}
                    </button>
                </TooltipPrimitive.Trigger>

                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        side="bottom"
                        align="start"
                        sideOffset={6}
                        collisionPadding={12}
                        onClick={(e) => e.stopPropagation()}
                        className="z-50 w-64 animate-in rounded-xl border border-border/80 bg-popover p-3 text-popover-foreground shadow-botanical-md fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
                    >
                        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                            <span className="text-xs font-bold text-foreground">
                                Asal Pasokan
                            </span>
                            <span className="rounded-md border border-border/70 bg-muted/50 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground tabular-nums">
                                {daftarKecamatan.length.toLocaleString('id-ID')}{' '}
                                Kecamatan
                            </span>
                        </div>

                        <div className="mt-1.5 max-h-40 divide-y divide-border/50 overflow-y-auto pr-1">
                            {daftarKecamatan.map((kec, idx) => (
                                <div
                                    key={kec.id || idx}
                                    className="flex items-center justify-between gap-2 py-1.5 text-xs first:pt-1 last:pb-1"
                                >
                                    <span className="truncate font-semibold text-foreground">
                                        <EntityLink
                                            kind={ENTITY_KIND.KECAMATAN}
                                            id={kec.id}
                                        >
                                            Kec. {cleanKecamatan(kec.nama)}
                                        </EntityLink>
                                    </span>
                                    <span className="shrink-0 truncate text-[10px] text-muted-foreground">
                                        {kec.chapter_pasar ? (
                                            <EntityLink
                                                kind={ENTITY_KIND.CHAPTER}
                                                id={kec.chapter_pasar.id}
                                            >
                                                {formatNamaChapter(
                                                    kec.chapter_pasar.nama,
                                                )}
                                            </EntityLink>
                                        ) : (
                                            'Banyumas'
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}
