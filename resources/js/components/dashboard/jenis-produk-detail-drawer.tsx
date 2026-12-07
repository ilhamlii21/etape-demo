import { Link } from '@inertiajs/react';
import {
    Edit2,
    ExternalLink,
    Sprout,
    Trash2,
    TreeDeciduous,
    TrendingUp,
} from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import {
    LABEL_METODE_PERBANYAKAN,
    LABEL_POLA_PANEN,
    TIPE_JENIS_PRODUK,
    kelasBadgeTipeJenisProduk,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatStok } from '@/lib/utils';
import type { JenisProduk } from '@/types/dashboard';

interface JenisProdukDetailDrawerProps {
    detail: JenisProduk | null;
    onClose: () => void;
    onEdit: (item: JenisProduk) => void;
    onDelete: (item: JenisProduk) => void;
}

/**
 * JenisProdukDetailDrawer - Laci rincian komprehensif untuk satu jenis produk.
 * Menyajikan identitas botani, 4 metrik bento, jalur taksonomi lengkap, dan integrasi SIGAOKMAS.
 */
export function JenisProdukDetailDrawer({
    detail,
    onClose,
    onEdit,
    onDelete,
}: JenisProdukDetailDrawerProps) {
    if (!detail) {
        return null;
    }

    const isBibit = detail.type === TIPE_JENIS_PRODUK.BIBIT_POHON;
    const Icon = isBibit ? TreeDeciduous : Sprout;
    const kategori = detail.kategori_produk;
    const subBidang = kategori?.sub_bidang;
    const bidang = subBidang?.bidang;

    const satuan = isBibit ? 'batang' : 'berat';
    const totalSiklus = detail.total_siklus_aktif ?? 0;
    const totalStok = detail.total_stok_katalog ?? 0;

    return (
        <SlideOverDrawer
            isOpen={Boolean(detail)}
            onClose={onClose}
            title={detail.nama_jenis}
            subtitle={isBibit ? 'Jenis Bibit Pohon' : 'Jenis Tanaman'}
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
            <div className="flex flex-col gap-4 text-xs">
                {/* 1. Meta & Status Bar */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="text-muted-foreground">
                        {detail.created_at ? `Sejak ${detail.created_at}` : '-'}
                    </span>
                    <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${kelasBadgeTipeJenisProduk(detail.type)}`}
                    >
                        <Icon className="size-3" />
                        <span>{isBibit ? 'Bibit Pohon' : 'Tanaman'}</span>
                    </span>
                </div>

                {/* 2. Bento Grid 4 Mini Metrik */}
                <div className="grid grid-cols-2 gap-2">
                    {/* Metrik 1: Durasi Panen / Metode */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            {isBibit ? 'Metode Perbanyakan' : 'Durasi Panen'}
                        </span>
                        <div className="mt-1">
                            <span className="text-base font-bold text-foreground">
                                {isBibit
                                    ? detail.metode_perbanyakan
                                        ? LABEL_METODE_PERBANYAKAN[
                                              detail.metode_perbanyakan
                                          ]
                                        : '—'
                                    : detail.durasi_panen_hari
                                      ? `~${detail.durasi_panen_hari} Hari`
                                      : '—'}
                            </span>
                            <p className="text-[10px] text-muted-foreground">
                                {isBibit
                                    ? 'Teknik Pembibitan'
                                    : 'Waktu Menuju Panen'}
                            </p>
                        </div>
                    </div>

                    {/* Metrik 2: Pola Panen */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            {isBibit ? 'Tipe Produksi' : 'Pola Panen'}
                        </span>
                        <div className="mt-1">
                            <span className="truncate text-base font-bold text-foreground">
                                {isBibit
                                    ? 'Bibit Kebun'
                                    : detail.pola_panen
                                      ? LABEL_POLA_PANEN[detail.pola_panen]
                                      : '—'}
                            </span>
                            <p className="truncate text-[10px] text-muted-foreground">
                                {!isBibit &&
                                detail.pola_panen === 'panen_berulang' &&
                                detail.interval_panen_hari
                                    ? `Tiap ${detail.interval_panen_hari} hari${
                                          detail.jumlah_interval
                                              ? ` · ${detail.jumlah_interval}x panen`
                                              : ''
                                      }`
                                    : isBibit
                                      ? 'Hasil Vegetatif'
                                      : 'Satu Siklus'}
                            </p>
                        </div>
                    </div>

                    {/* Metrik 3: Siklus Tanam Aktif (dengan Tautan ke Data Siklus Tanam) */}
                    <Link
                        href={`/dashboard/siklus-tanam?search=${encodeURIComponent(detail.nama_jenis)}`}
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Data Siklus Tanam untuk jenis produk ini"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Siklus Tanam Aktif
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalSiklus}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Siklus &rarr;
                            </span>
                        </div>
                    </Link>

                    {/* Metrik 4: Stok Etalase Publik (dengan Tautan ke Produk Katalog) */}
                    <Link
                        href={`/dashboard/produk-katalog?id=${detail.id}`}
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Manajemen Produk Katalog"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Stok di Etalase
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {formatStok(totalStok, satuan)}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                &rarr;
                            </span>
                        </div>
                    </Link>
                </div>

                {/* 3. Jalur Taksonomi Lengkap */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        Hierarki Taksonomi
                    </span>
                    <dl className="divide-y divide-border/50 text-xs">
                        <div className="flex items-center justify-between py-2">
                            <dt className="text-muted-foreground">Bidang</dt>
                            <dd className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.BIDANG}
                                    id={bidang?.id}
                                    nama={bidang?.nama_bidang}
                                >
                                    {bidang?.nama_bidang || 'Pertanian'}
                                </EntityLink>
                            </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <dt className="text-muted-foreground">
                                Sub Bidang
                            </dt>
                            <dd className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.SUB_BIDANG}
                                    id={subBidang?.id}
                                    nama={subBidang?.nama_sub_bidang}
                                >
                                    {subBidang?.nama_sub_bidang || 'Hasil Bumi'}
                                </EntityLink>
                            </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <dt className="text-muted-foreground">
                                Kategori Produk
                            </dt>
                            <dd className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.KATEGORI_PRODUK}
                                    id={kategori?.id}
                                    nama={kategori?.nama_kategori}
                                >
                                    {kategori?.nama_kategori || '—'}
                                </EntityLink>
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* 4. Rincian Parameter Produksi & Interval */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        Parameter Produksi
                    </span>
                    <dl className="divide-y divide-border/50 text-xs">
                        {isBibit ? (
                            <>
                                <div className="flex items-center justify-between py-2">
                                    <dt className="text-muted-foreground">
                                        Tipe Entitas
                                    </dt>
                                    <dd className="font-semibold text-foreground">
                                        Bibit Pohon
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <dt className="text-muted-foreground">
                                        Metode Perbanyakan
                                    </dt>
                                    <dd className="font-semibold text-foreground">
                                        {detail.metode_perbanyakan
                                            ? LABEL_METODE_PERBANYAKAN[
                                                  detail.metode_perbanyakan
                                              ]
                                            : '—'}
                                    </dd>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center justify-between py-2">
                                    <dt className="text-muted-foreground">
                                        Durasi Panen
                                    </dt>
                                    <dd className="font-semibold text-foreground tabular-nums">
                                        {detail.durasi_panen_hari
                                            ? `~${detail.durasi_panen_hari} Hari`
                                            : '—'}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <dt className="text-muted-foreground">
                                        Pola Panen
                                    </dt>
                                    <dd className="font-semibold text-foreground">
                                        {detail.pola_panen
                                            ? LABEL_POLA_PANEN[
                                                  detail.pola_panen
                                              ]
                                            : '—'}
                                    </dd>
                                </div>
                                {detail.pola_panen === 'panen_berulang' && (
                                    <>
                                        <div className="flex items-center justify-between py-2">
                                            <dt className="text-muted-foreground">
                                                Interval Panen
                                            </dt>
                                            <dd className="font-semibold text-foreground tabular-nums">
                                                {detail.interval_panen_hari
                                                    ? `Tiap ${detail.interval_panen_hari} Hari`
                                                    : '—'}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between py-2">
                                            <dt className="text-muted-foreground">
                                                Jumlah Interval
                                            </dt>
                                            <dd className="font-semibold text-foreground tabular-nums">
                                                {detail.jumlah_interval
                                                    ? `${detail.jumlah_interval} Kali Siklus Panen`
                                                    : '—'}
                                            </dd>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </dl>
                </div>

                {/* 5. Tautan Luar SIGAOKMAS Banyumas */}
                <div className="rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <span className="block text-xs font-semibold text-foreground">
                                Informasi Harga Pasar
                            </span>
                            <span className="block text-[11px] text-muted-foreground">
                                Cek tren dan pemantauan harga di SIGAOKMAS
                                Banyumas.
                            </span>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-8 shrink-0 gap-1.5 text-xs"
                        >
                            <a
                                href="/sigaokmas"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <TrendingUp className="size-3.5 text-primary" />
                                <span>SIGAOKMAS</span>
                                <ExternalLink className="size-3 text-muted-foreground" />
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default JenisProdukDetailDrawer;
