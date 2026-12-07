import { Link } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import {
    getGambarProduk,
    satuanStokProduk,
    statusStokProduk,
} from '@/lib/katalog';
import { cleanKecamatan, cn, formatStok } from '@/lib/utils';
import type { ProdukKatalog } from '@/types/dashboard';

/**
 * Foto jenis produk, atau penanda netral bila tidak ada foto yang mewakili.
 */
export function GambarProduk({
    fotoUrl,
    nama,
    className,
}: {
    fotoUrl?: string | null;
    nama?: string | null;
    className?: string;
}) {
    const sumber = fotoUrl || getGambarProduk(nama ?? undefined);

    if (!sumber) {
        return (
            <div
                className={cn(
                    'flex size-full flex-col items-center justify-center gap-1 bg-muted text-muted-foreground',
                    className,
                )}
                aria-hidden="true"
            >
                <span className="text-[10px] font-medium text-muted-foreground/60">
                    Tanpa Foto
                </span>
            </div>
        );
    }

    return (
        <img
            src={sumber}
            alt={nama ? `Foto ${nama}` : ''}
            loading="lazy"
            decoding="async"
            className={cn('size-full object-cover', className)}
        />
    );
}

/**
 * Pil status stok minimalis di atas foto produk.
 */
export function PilStatusStok({ stok }: { stok: number }) {
    const tersedia = stok > 0;

    return (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-overlay-border bg-overlay px-2 py-0.5 text-[11px] font-medium text-overlay-foreground backdrop-blur-xs">
            <span
                className={cn(
                    'size-1.5 rounded-full',
                    tersedia ? 'bg-emerald-400' : 'bg-neutral-400',
                )}
            />
            {statusStokProduk(stok)}
        </span>
    );
}

/**
 * Kartu produk katalog publik (Tampilan Kisi / Grid).
 * Menampilkan hanya informasi esensial: Foto, Kategori, Nama, Wilayah Asal, dan Stok.
 * Tanpa durasi panen (H-XX) dan tanpa perubahan warna teks saat hover.
 */
export function KartuProduk({ item }: { item: ProdukKatalog }) {
    const namaJenis = item.jenis_produk?.nama_jenis || 'Jenis Produk';
    const kategori = item.jenis_produk?.kategori_produk?.nama_kategori;
    const satuan = satuanStokProduk(item);
    const kecamatan = item.kecamatan;
    const fotoUrl = item.foto_url || item.jenis_produk?.foto_url;

    return (
        <Link
            href={`/katalog/${item.id}`}
            prefetch="hover"
            className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-botanical"
        >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <GambarProduk fotoUrl={fotoUrl} nama={namaJenis} />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                <div className="min-w-0">
                    {kategori && (
                        <p className="truncate text-[11px] font-medium text-muted-foreground">
                            {kategori}
                        </p>
                    )}
                    <h3 className="mt-0.5 truncate text-sm font-bold text-foreground">
                        {namaJenis}
                    </h3>

                    {kecamatan?.nama && (
                        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <MapPin
                                className="size-3 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <span className="truncate">
                                {cleanKecamatan(kecamatan.nama)}
                                {kecamatan.chapter_pasar?.nama
                                    ? ` • ${kecamatan.chapter_pasar.nama}`
                                    : ''}
                            </span>
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-2 text-xs">
                    <span className="text-xs text-muted-foreground">Stok</span>
                    <span className="font-bold text-foreground tabular-nums">
                        {formatStok(item.stok, satuan)}
                    </span>
                </div>
            </div>
        </Link>
    );
}

/**
 * Baris produk katalog publik (Tampilan Daftar / List).
 * Menampilkan hanya informasi esensial dalam format padat.
 */
export function BarisProduk({ item }: { item: ProdukKatalog }) {
    const namaJenis = item.jenis_produk?.nama_jenis || 'Jenis Produk';
    const kategori = item.jenis_produk?.kategori_produk?.nama_kategori;
    const satuan = satuanStokProduk(item);
    const kecamatan = item.kecamatan;
    const fotoUrl = item.foto_url || item.jenis_produk?.foto_url;

    return (
        <Link
            href={`/katalog/${item.id}`}
            prefetch="hover"
            className="group flex min-w-0 items-center gap-3 rounded-xl border border-border/80 bg-card p-2.5 shadow-2xs transition-colors duration-150 hover:border-primary/50 hover:bg-muted/30"
        >
            <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                <GambarProduk fotoUrl={fotoUrl} nama={namaJenis} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground">
                    {namaJenis}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                    {[
                        kategori,
                        kecamatan?.nama ? cleanKecamatan(kecamatan.nama) : null,
                    ]
                        .filter(Boolean)
                        .join(' • ')}
                </p>
            </div>

            <div className="w-24 shrink-0 text-right text-xs font-bold text-foreground tabular-nums">
                {formatStok(item.stok, satuan)}
            </div>
        </Link>
    );
}
