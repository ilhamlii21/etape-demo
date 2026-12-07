import { Link } from '@inertiajs/react';
import { Edit2, Eye, Tags, Trash2 } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { TIPE_JENIS_PRODUK } from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { KategoriProduk } from '@/types/dashboard';

/**
 * Hitung ringkasan jumlah jenis, komposisi STI, siklus aktif, dan produk katalog
 * dari sebuah objek KategoriProduk dengan fallback aman bila agregat backend kosong.
 */
export function ringkasanKategoriProduk(item: KategoriProduk) {
    const jenisList = item.jenis_produk ?? [];
    const totalJenis =
        item.total_jenis ?? item.jenis_produk_count ?? jenisList.length;
    const totalTanaman =
        item.total_tanaman ??
        jenisList.filter(
            (j) =>
                (j.type || TIPE_JENIS_PRODUK.TANAMAN) ===
                TIPE_JENIS_PRODUK.TANAMAN,
        ).length;
    const totalBibit =
        item.total_bibit ??
        jenisList.filter((j) => j.type === TIPE_JENIS_PRODUK.BIBIT_POHON)
            .length;
    const totalSiklusAktif =
        item.total_siklus_aktif ??
        jenisList.reduce((acc, j) => acc + (j.total_siklus_aktif ?? 0), 0);
    const totalJenisBerproduksi =
        item.total_jenis_berproduksi ??
        jenisList.filter((j) => (j.total_siklus_aktif ?? 0) > 0).length;
    const totalProdukKatalog =
        item.total_produk_katalog ??
        jenisList.reduce((acc, j) => acc + (j.total_produk_katalog ?? 0), 0);

    return {
        totalJenis,
        totalTanaman,
        totalBibit,
        totalSiklusAktif,
        totalJenisBerproduksi,
        totalProdukKatalog,
        komposisiLabel: formatKomposisiJenis(
            totalJenis,
            totalTanaman,
            totalBibit,
        ),
    };
}

/**
 * Format komposisi subtipe jenis produk (hanya saat memuat bibit pohon agar tidak
 * mengulang angka total yang sudah tampil pada kategori tanaman homogen).
 */
export function formatKomposisiJenis(
    totalJenis: number,
    totalTanaman: number,
    totalBibit: number,
): string | null {
    if (totalJenis === 0 || totalBibit === 0) {
        return null;
    }

    const parts: string[] = [];

    if (totalTanaman > 0) {
        parts.push(`${totalTanaman.toLocaleString('id-ID')} Tanaman`);
    }

    parts.push(`${totalBibit.toLocaleString('id-ID')} Bibit Pohon`);

    return parts.join(' · ');
}

interface KategoriProdukCardProps {
    kategori: KategoriProduk;
    index: number;
    highlightEdit: boolean;
    isFocused?: boolean;
    onViewDetail: (kategori: KategoriProduk) => void;
    onEdit: (kategori: KategoriProduk) => void;
    onDelete: (kategori: KategoriProduk) => void;
}

/**
 * KategoriProdukCard - Kartu grid 4 blok untuk satu Kategori Produk.
 */
export function KategoriProdukCard({
    kategori,
    index,
    highlightEdit,
    isFocused = false,
    onViewDetail,
    onEdit,
    onDelete,
}: KategoriProdukCardProps) {
    const { totalJenis, totalSiklusAktif, totalProdukKatalog, komposisiLabel } =
        ringkasanKategoriProduk(kategori);
    const subBidang = kategori.sub_bidang;
    const bidang = subBidang?.bidang;
    const tanpaInduk = !kategori.sub_bidang_id || !subBidang;

    return (
        <div
            className={`flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150 ${
                isFocused ? 'row-focus-flash' : ''
            }`}
        >
            <div className="flex flex-col gap-3">
                {/* Blok 1: Identitas Kategori Produk */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Tags className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <button
                                type="button"
                                onClick={() => onViewDetail(kategori)}
                                className="block w-full truncate rounded-sm text-left text-sm leading-tight font-bold text-foreground transition-colors hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2"
                            >
                                {kategori.nama_kategori}
                            </button>
                            <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground tabular-nums">
                                {kategori.created_at
                                    ? `Sejak ${kategori.created_at}`
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    {tanpaInduk ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground">
                            Tanpa Induk
                        </span>
                    ) : totalJenis === 0 ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-muted-foreground">
                            Belum Ada Jenis
                        </span>
                    ) : null}
                </div>

                {/* Blok 2: Induk Sub Bidang & Bidang */}
                {subBidang ? (
                    <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-foreground">
                        <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                            Induk:
                        </span>
                        <span className="min-w-0 truncate">
                            <EntityLink
                                kind={ENTITY_KIND.SUB_BIDANG}
                                id={kategori.sub_bidang_id}
                                nama={subBidang.nama_sub_bidang}
                            >
                                {subBidang.nama_sub_bidang}
                            </EntityLink>
                            {bidang ? (
                                <>
                                    <span className="mx-1 font-normal text-muted-foreground">
                                        ·
                                    </span>
                                    <EntityLink
                                        kind={ENTITY_KIND.BIDANG}
                                        id={bidang.id}
                                        nama={bidang.nama_bidang}
                                        className="font-medium text-muted-foreground"
                                    >
                                        {bidang.nama_bidang}
                                    </EntityLink>
                                </>
                            ) : null}
                        </span>
                    </div>
                ) : (
                    <span className="text-[11px] text-muted-foreground">
                        Tanpa Induk
                    </span>
                )}

                {/* Blok 3: Bento Metrik 2-Kolom */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                    <div className="min-w-0">
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Jenis Produk
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            {totalJenis > 0 ? (
                                <Link
                                    href={`/dashboard/jenis-produk?id=${kategori.id}`}
                                    className="truncate text-sm font-bold text-foreground tabular-nums transition-colors hover:text-primary hover:underline"
                                    title={`Buka ${totalJenis} Jenis Produk terkait`}
                                >
                                    {totalJenis.toLocaleString('id-ID')} Jenis
                                    Produk
                                </Link>
                            ) : (
                                <span className="truncate text-sm font-bold text-muted-foreground tabular-nums">
                                    0 Jenis Produk
                                </span>
                            )}
                            {komposisiLabel ? (
                                <span className="truncate text-[11px] font-medium text-muted-foreground tabular-nums">
                                    {komposisiLabel}
                                </span>
                            ) : null}
                        </div>
                    </div>

                    <div className="min-w-0">
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Siklus Aktif
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span
                                className={`truncate text-sm font-bold tabular-nums ${
                                    totalSiklusAktif > 0
                                        ? 'text-foreground'
                                        : 'text-muted-foreground'
                                }`}
                            >
                                {totalSiklusAktif.toLocaleString('id-ID')}{' '}
                                Siklus
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground tabular-nums">
                                {totalProdukKatalog.toLocaleString('id-ID')}{' '}
                                Produk Katalog
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Blok 4: Footer Aksi */}
            <div className="mt-3 flex items-center justify-end gap-1 border-t border-border/60 pt-2.5">
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewDetail(kategori)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Lihat Rincian Kategori Produk"
                    aria-label="Lihat Rincian Kategori Produk"
                >
                    <Eye className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(kategori)}
                    style={
                        highlightEdit
                            ? {
                                  animation:
                                      'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                  animationDelay: `${Math.min(index * 65, 650)}ms`,
                              }
                            : undefined
                    }
                    className="h-7 w-7 p-0 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                    title="Ubah Kategori Produk"
                    aria-label="Ubah Kategori Produk"
                >
                    <Edit2 className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(kategori)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                    title="Hapus Kategori Produk"
                    aria-label="Hapus Kategori Produk"
                >
                    <Trash2 className="size-3.5" />
                </Button>
            </div>
        </div>
    );
}

export default KategoriProdukCard;
