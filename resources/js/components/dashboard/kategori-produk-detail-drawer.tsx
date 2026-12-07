import { Link } from '@inertiajs/react';
import { Edit2, Sprout, Trash2 } from 'lucide-react';
import React from 'react';
import { ringkasanKategoriProduk } from '@/components/dashboard/kategori-produk-card';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import {
    LABEL_METODE_PERBANYAKAN,
    LABEL_POLA_PANEN,
    LABEL_TIPE_JENIS_PRODUK,
    TIPE_JENIS_PRODUK,
    kelasBadgeTipeJenisProduk,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { JenisProduk, KategoriProduk } from '@/types/dashboard';

interface KategoriProdukDetailDrawerProps {
    detail: KategoriProduk | null;
    onClose: () => void;
    onEdit: (item: KategoriProduk) => void;
    onDelete: (item: KategoriProduk) => void;
}

/**
 * Ringkasan parameter agronomi satu jenis produk (durasi/pola panen tanaman atau metode perbanyakan bibit).
 * Mengembalikan null bila parameter belum diisi agar UI tidak menampilkan placeholder bertele-tele.
 */
function keteranganJenis(item: JenisProduk): string | null {
    if (item.type === TIPE_JENIS_PRODUK.BIBIT_POHON) {
        return item.metode_perbanyakan
            ? `Perbanyakan ${LABEL_METODE_PERBANYAKAN[item.metode_perbanyakan]}`
            : null;
    }

    const parts: string[] = [];

    if (item.durasi_panen_hari) {
        parts.push(`~${item.durasi_panen_hari.toLocaleString('id-ID')} Hari`);
    }

    if (item.pola_panen) {
        parts.push(LABEL_POLA_PANEN[item.pola_panen]);
    }

    return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * KategoriProdukDetailDrawer - Laci rincian ringkas untuk satu Kategori Produk.
 * Menyajikan 4 bento mini metrik, jalur hierarki Bidang -> Sub Bidang via EntityLink,
 * serta daftar Jenis Produk terhubung beserta status siklus aktifnya.
 */
export function KategoriProdukDetailDrawer({
    detail,
    onClose,
    onEdit,
    onDelete,
}: KategoriProdukDetailDrawerProps) {
    if (!detail) {
        return null;
    }

    const {
        totalJenis,
        totalTanaman,
        totalBibit,
        totalSiklusAktif,
        totalProdukKatalog,
    } = ringkasanKategoriProduk(detail);

    const subBidang = detail.sub_bidang;
    const bidang = subBidang?.bidang;
    const jenisList = detail.jenis_produk ?? [];
    const tanpaInduk = !detail.sub_bidang_id || !subBidang;
    const rataDurasi = detail.rata_durasi_hari ?? null;
    const campuranTipe = totalTanaman > 0 && totalBibit > 0;

    return (
        <SlideOverDrawer
            isOpen={Boolean(detail)}
            onClose={onClose}
            title={detail.nama_kategori}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(detail)}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        <Trash2 className="size-3.5" />
                        <span>Hapus</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(detail)}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        <Edit2 className="size-3.5" />
                        <span>Ubah</span>
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3.5 text-xs">
                {/* 1. Meta & Status Bar (badge hanya saat ada kondisi perhatian) */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="text-muted-foreground">
                        {detail.created_at ? `Sejak ${detail.created_at}` : '-'}
                    </span>
                    {tanpaInduk ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold text-status-warning-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                            <span>Tanpa Induk</span>
                        </span>
                    ) : totalJenis === 0 ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold text-status-warning-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                            <span>Belum Ada Jenis</span>
                        </span>
                    ) : null}
                </div>

                {/* 2. Bento Grid 4 Mini Metrik (tanpa subteks redundan) */}
                <div className="grid grid-cols-2 gap-2">
                    {/* Metrik 1: Jenis Produk */}
                    {totalJenis > 0 ? (
                        <Link
                            href={`/dashboard/jenis-produk?id=${detail.id}`}
                            onClick={onClose}
                            className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                            title="Buka Data Jenis Produk di kategori ini"
                        >
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Jenis Produk
                            </span>
                            <div className="mt-1 flex items-baseline gap-1">
                                <span className="text-base font-bold text-foreground">
                                    {totalJenis.toLocaleString('id-ID')}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    &rarr;
                                </span>
                            </div>
                        </Link>
                    ) : (
                        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                                Jenis Produk
                            </span>
                            <div className="mt-1">
                                <span className="text-base font-bold text-foreground">
                                    0
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Metrik 2: Siklus Tanam Aktif */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Siklus Tanam Aktif
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalSiklusAktif.toLocaleString('id-ID')}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Siklus
                            </span>
                        </div>
                    </div>

                    {/* Metrik 3: Produk Katalog */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Produk Katalog
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalProdukKatalog.toLocaleString('id-ID')}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Produk
                            </span>
                        </div>
                    </div>

                    {/* Metrik 4: Rata-rata Durasi Panen */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Rata-rata Durasi Panen
                        </span>
                        <div className="mt-1">
                            <span className="text-base font-bold text-foreground">
                                {rataDurasi
                                    ? `~${rataDurasi.toLocaleString('id-ID')} Hari`
                                    : '—'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. Hierarki Taksonomi */}
                <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                        Hierarki Taksonomi
                    </span>
                    <dl className="divide-y divide-border/50 text-xs">
                        <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="shrink-0 text-muted-foreground">
                                Bidang
                            </dt>
                            <dd className="min-w-0 truncate text-right font-semibold text-foreground">
                                {bidang ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.BIDANG}
                                        id={bidang.id}
                                        nama={bidang.nama_bidang}
                                        onClick={onClose}
                                    >
                                        {bidang.nama_bidang}
                                    </EntityLink>
                                ) : (
                                    <span className="font-normal text-muted-foreground">
                                        Tanpa Induk
                                    </span>
                                )}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="shrink-0 text-muted-foreground">
                                Sub Bidang
                            </dt>
                            <dd className="min-w-0 truncate text-right font-semibold text-foreground">
                                {subBidang ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.SUB_BIDANG}
                                        id={detail.sub_bidang_id}
                                        nama={subBidang.nama_sub_bidang}
                                        onClick={onClose}
                                    >
                                        {subBidang.nama_sub_bidang}
                                    </EntityLink>
                                ) : (
                                    <span className="font-normal text-muted-foreground">
                                        Tanpa Induk
                                    </span>
                                )}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* 4. Daftar Jenis Produk */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                            <Sprout className="size-3.5 shrink-0 text-primary" />
                            <span className="text-[11px] font-semibold text-muted-foreground">
                                Jenis Produk
                            </span>
                        </div>
                        {jenisList.length > 0 && (
                            <Link
                                href={`/dashboard/jenis-produk?id=${detail.id}`}
                                onClick={onClose}
                                className="text-[11px] font-medium text-primary hover:underline"
                            >
                                Lihat Semua &rarr;
                            </Link>
                        )}
                    </div>

                    {jenisList.length > 0 ? (
                        <div className="flex max-h-64 flex-col divide-y divide-border/50 overflow-y-auto">
                            {jenisList.map((jenis) => {
                                const siklus = jenis.total_siklus_aktif ?? 0;
                                const tipe =
                                    jenis.type ?? TIPE_JENIS_PRODUK.TANAMAN;
                                const keterangan = keteranganJenis(jenis);

                                return (
                                    <div
                                        key={jenis.id}
                                        className="flex items-center justify-between gap-3 py-2"
                                    >
                                        <div className="flex min-w-0 flex-col gap-0.5">
                                            <EntityLink
                                                kind={ENTITY_KIND.JENIS_PRODUK}
                                                id={jenis.id}
                                                nama={jenis.nama_jenis}
                                                onClick={onClose}
                                                className="truncate font-semibold text-foreground"
                                            >
                                                {jenis.nama_jenis}
                                            </EntityLink>
                                            {keterangan ? (
                                                <span className="truncate text-[11px] text-muted-foreground tabular-nums">
                                                    {keterangan}
                                                </span>
                                            ) : null}
                                        </div>

                                        {(siklus > 0 || campuranTipe) && (
                                            <div className="flex shrink-0 items-center gap-2 tabular-nums">
                                                {siklus > 0 && (
                                                    <span className="text-[11px] font-medium text-muted-foreground">
                                                        {siklus.toLocaleString(
                                                            'id-ID',
                                                        )}{' '}
                                                        siklus
                                                    </span>
                                                )}
                                                {campuranTipe && (
                                                    <span
                                                        className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${kelasBadgeTipeJenisProduk(tipe)}`}
                                                    >
                                                        {
                                                            LABEL_TIPE_JENIS_PRODUK[
                                                                tipe
                                                            ]
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <span className="text-[11px] text-muted-foreground italic">
                            Belum ada jenis produk terhubung.
                        </span>
                    )}
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default KategoriProdukDetailDrawer;
