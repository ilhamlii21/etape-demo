import { Calendar, Eye, LandPlot, User as UserIcon, Wheat } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { cleanKecamatan } from '@/lib/utils';
import type { HasilPanenItem } from '@/types/dashboard';

interface HasilPanenCardProps {
    item: HasilPanenItem;
    onViewDetail: (item: HasilPanenItem) => void;
}

/**
 * HasilPanenCard - Kartu visual hasil panen untuk mode grid (arsitektur utilitarian).
 * Selaras dengan gaya visual SiklusTanamCard, BibitPohonCard, dan ProdukKatalogCard.
 */
export function HasilPanenCard({ item, onViewDetail }: HasilPanenCardProps) {
    const namaJenis = item.jenis_produk?.nama_jenis || 'Produk Pertanian';
    const kategori = item.jenis_produk?.kategori || 'Tanaman';
    const namaPetani = item.petani?.nama || 'Petani Mitra';
    const poktan = item.petani?.kelompok_tani
        ? `Poktan ${item.petani.kelompok_tani}`
        : '';
    const namaLahan = item.lahan?.nama_lahan || 'Lahan';
    const namaKec = cleanKecamatan(item.lahan?.kecamatan);

    const isApproved = item.status === 'disetujui';
    const isPending = item.status === 'diajukan';
    const isRejected = item.status === 'ditolak';

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-2.5">
                {/* Header Card: Ikon Avatar, Nama Produk, & Status */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Wheat className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="truncate text-sm font-bold text-foreground"
                                title={namaJenis}
                            >
                                {item.jenis_produk?.id ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.JENIS_PRODUK}
                                        id={item.jenis_produk.id}
                                        nama={namaJenis}
                                    >
                                        {namaJenis}
                                    </EntityLink>
                                ) : (
                                    namaJenis
                                )}
                            </h3>
                            <p className="truncate text-[11px] text-muted-foreground">
                                {kategori}
                            </p>
                        </div>
                    </div>

                    <div className="shrink-0">
                        {isApproved && (
                            <Badge variant="success" className="text-[10px]">
                                Disetujui
                            </Badge>
                        )}
                        {isPending && (
                            <Badge variant="warning" className="text-[10px]">
                                Diajukan
                            </Badge>
                        )}
                        {isRejected && (
                            <Badge
                                variant="destructive"
                                className="text-[10px]"
                            >
                                Ditolak
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Metadata Substantif 2-Kolom: Petani, Lahan, Tanggal, Sumber */}
                <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                    <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80">
                            <UserIcon className="size-3 shrink-0" />
                            <span>Petani Mitra</span>
                        </div>
                        <p className="mt-0.5 truncate font-semibold text-foreground">
                            {item.petani?.id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={item.petani.id}
                                    nama={namaPetani}
                                >
                                    {namaPetani}
                                </EntityLink>
                            ) : (
                                namaPetani
                            )}
                        </p>
                        {poktan && (
                            <p className="truncate text-[10px] text-muted-foreground">
                                {poktan}
                            </p>
                        )}
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80">
                            <LandPlot className="size-3 shrink-0" />
                            <span>Lokasi Lahan</span>
                        </div>
                        <p className="mt-0.5 truncate font-semibold text-foreground">
                            {item.lahan?.id ? (
                                <EntityLink
                                    kind={ENTITY_KIND.LAHAN}
                                    id={item.lahan.id}
                                    nama={namaLahan}
                                >
                                    {namaLahan}
                                </EntityLink>
                            ) : (
                                namaLahan
                            )}
                        </p>
                        {namaKec && namaKec !== '-' && (
                            <p className="truncate text-[10px] text-muted-foreground">
                                Kec. {namaKec}
                            </p>
                        )}
                    </div>

                    <div className="min-w-0 border-t border-border/40 pt-2">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80">
                            <Calendar className="size-3 shrink-0" />
                            <span>Tanggal Panen</span>
                        </div>
                        <p className="mt-0.5 truncate font-semibold text-foreground tabular-nums">
                            {item.tanggal_laporan || '-'}
                        </p>
                    </div>

                    <div className="min-w-0 border-t border-border/40 pt-2">
                        <span className="text-[11px] font-medium text-muted-foreground/80">
                            Sumber Pencatatan
                        </span>
                        <p className="mt-0.5 truncate text-[11px] font-medium text-foreground">
                            {item.sumber_pencatatan_label}
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer Card: Kuantitas Panen & Aksi */}
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                <div className="flex flex-col tabular-nums">
                    <span className="text-[11px] font-medium text-muted-foreground">
                        Jumlah Panen
                    </span>
                    <span className="text-sm font-bold text-foreground tabular-nums">
                        {item.jumlah_panen.toLocaleString('id-ID')} Kg
                    </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onViewDetail(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Hasil Panen"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default HasilPanenCard;
