import { Edit2, Trash2 } from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatKecamatan, getProgressColorTokens } from '@/lib/utils';
import type { Produk } from '@/types/dashboard';

interface SiklusTanamDetailDrawerProps {
    detailProduk: Produk | null;
    isPetani: boolean;
    onClose: () => void;
    onEdit: (produk: Produk) => void;
    onDelete: (produk: Produk) => void;
}

export function SiklusTanamDetailDrawer({
    detailProduk,
    isPetani,
    onClose,
    onEdit,
    onDelete,
}: SiklusTanamDetailDrawerProps) {
    if (!detailProduk) {
        return null;
    }

    const prog = detailProduk.progress_tanam || 0;
    const tokens = getProgressColorTokens(prog, detailProduk.estimasi_panen);

    return (
        <SlideOverDrawer
            isOpen={Boolean(detailProduk)}
            onClose={onClose}
            title={detailProduk.nama_jenis || 'Detail Siklus Tanam'}
            subtitle={`${detailProduk.jenis_produk?.kategori_produk?.nama_kategori || 'Jenis'} • ${detailProduk.pola_panen || 'Sekali Panen'}`}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    {!isPetani && (
                        <>
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => onDelete(detailProduk)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Hapus Siklus</span>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onEdit(detailProduk)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Edit2 className="size-3.5" />
                                <span>Ubah Siklus</span>
                            </Button>
                        </>
                    )}
                </div>
            }
        >
            <div className="flex flex-col gap-5 text-sm">
                {/* Section 1: Progress & Status Panen */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Progres Masa Tanam
                        </span>
                        <span
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                            style={tokens.badgeStyle}
                        >
                            <span
                                className="size-1.5 rounded-full"
                                style={tokens.dotStyle}
                            />
                            {detailProduk.estimasi_panen || `${prog}%`}
                        </span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between text-xs tabular-nums">
                        <span
                            className="text-2xl font-bold"
                            style={tokens.textStyle}
                        >
                            {prog}%
                        </span>
                        <span className="text-muted-foreground">
                            Status:{' '}
                            {detailProduk.status_stok || 'Menunggu Panen'}
                        </span>
                    </div>

                    <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="progress-bar-continuous h-full w-full rounded-full transition-all duration-300"
                            style={{
                                clipPath: `inset(0 calc(100% - ${Math.min(100, Math.max(0, prog))}%) 0 0 round 9999px)`,
                            }}
                        />
                    </div>
                </div>

                {/* Section 2: Informasi Waktu Budidaya */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-4">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                        Jadwal Budidaya
                    </span>
                    <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                        <div>
                            <span className="text-muted-foreground">
                                Tanggal Tanam:
                            </span>
                            <p className="font-semibold text-foreground">
                                {detailProduk.tanggal_tanam || '-'}
                            </p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">
                                Umur Tanaman:
                            </span>
                            <p className="font-semibold text-foreground">
                                {detailProduk.umur_hst || '-'}
                            </p>
                        </div>
                        <div className="border-t border-border/60 pt-2">
                            <span className="text-muted-foreground">
                                Estimasi Panen:
                            </span>
                            <p className="font-semibold text-foreground">
                                {detailProduk.tgl_panen_estimasi || '-'}
                            </p>
                        </div>
                        <div className="border-t border-border/60 pt-2">
                            <span className="text-muted-foreground">
                                Durasi Panen:
                            </span>
                            <p className="font-semibold text-foreground tabular-nums">
                                {detailProduk.jenis_produk?.durasi_panen_hari
                                    ? `~${detailProduk.jenis_produk.durasi_panen_hari} Hari`
                                    : '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Section 3: Lahan & Petani */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-4">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                        Lahan & Petani
                    </span>
                    <div className="flex flex-col gap-2 text-xs">
                        <div>
                            <span className="text-muted-foreground">
                                Nama Lahan:
                            </span>
                            <p className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.LAHAN}
                                    id={
                                        detailProduk.lahan?.id ??
                                        detailProduk.lahan_id
                                    }
                                    nama={detailProduk.lahan?.nama_lahan}
                                >
                                    {detailProduk.lahan?.nama_lahan ||
                                        'Lahan Pertanian'}
                                </EntityLink>
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <span className="text-muted-foreground">
                                    Kecamatan:
                                </span>
                                <p className="font-medium text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.KECAMATAN}
                                        id={detailProduk.lahan?.kecamatan_id}
                                        nama={
                                            detailProduk.lahan?.kecamatan?.nama
                                        }
                                    >
                                        {formatKecamatan(
                                            detailProduk.lahan?.kecamatan?.nama,
                                        )}
                                    </EntityLink>
                                </p>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Chapter Pasar:
                                </span>
                                <p className="font-medium text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={
                                            detailProduk.lahan?.kecamatan
                                                ?.chapter_pasar_id
                                        }
                                        nama={
                                            detailProduk.lahan?.kecamatan
                                                ?.chapter_pasar?.nama
                                        }
                                    >
                                        {detailProduk.lahan?.kecamatan
                                            ?.chapter_pasar?.nama ||
                                            'Chapter Banyumas'}
                                    </EntityLink>
                                </p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2">
                            <div>
                                <span className="text-muted-foreground">
                                    Petani:
                                </span>
                                <p className="font-semibold text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.PETANI}
                                        id={detailProduk.lahan?.user?.id}
                                        nama={detailProduk.lahan?.user?.nama}
                                    >
                                        {detailProduk.lahan?.user?.nama || '-'}
                                    </EntityLink>
                                </p>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Kelompok Tani:
                                </span>
                                <p className="font-medium text-foreground">
                                    {detailProduk.lahan?.user?.kelompok_tani
                                        ? `Poktan ${detailProduk.lahan.user.kelompok_tani}`
                                        : 'Mandiri'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 4: Populasi & Luas */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-4">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                        Populasi & Luas
                    </span>
                    <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                        <div>
                            <span className="text-muted-foreground">
                                Populasi:
                            </span>
                            <p className="font-semibold text-foreground">
                                {detailProduk.populasi?.toLocaleString('id-ID')}{' '}
                                Batang
                            </p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">
                                Luas Lahan:
                            </span>
                            <p className="font-medium text-foreground">
                                {detailProduk.lahan?.luas_lahan
                                    ? `${Number(detailProduk.lahan.luas_lahan).toLocaleString('id-ID')} m²`
                                    : '-'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </SlideOverDrawer>
    );
}
