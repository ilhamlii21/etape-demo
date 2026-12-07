import {
    Calendar,
    Edit2,
    Eye,
    Trash2,
    Trees,
    TreeDeciduous,
    User as UserIcon,
} from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    LABEL_METODE_PERBANYAKAN,
    labelStatusBibit,
    varianBadgeStatusVerifikasi,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { cleanKecamatan } from '@/lib/utils';
import type { BibitPohon } from '@/types/dashboard';

interface BibitPohonCardProps {
    item: BibitPohon;
    index: number;
    isPetani: boolean;
    canDelete?: boolean;
    highlightEdit: boolean;
    onViewDetail: (item: BibitPohon) => void;
    onEdit: (item: BibitPohon) => void;
    onDelete: (item: BibitPohon) => void;
}

/**
 * BibitPohonCard - Kartu bibit pohon untuk mode grid.
 *
 * Sengaja tanpa bar progres: `hitungProgress()` bibit mengembalikan sentimeter,
 * bukan persentase, sehingga bar 0-100% akan menjadi metafora palsu. Kesiapan
 * ditampilkan sebagai tiga angka tabular (tinggi, umur, stok).
 */
export function BibitPohonCard({
    item,
    index,
    isPetani,
    canDelete = false,
    highlightEdit,
    onViewDetail,
    onEdit,
    onDelete,
}: BibitPohonCardProps) {
    const namaLahan = item.lahan?.nama_lahan || 'Lahan';
    const namaKec = cleanKecamatan(item.lahan?.kecamatan?.nama);
    const namaPetani = item.lahan?.user?.nama;
    const poktan = item.lahan?.user?.kelompok_tani
        ? `Poktan ${item.lahan.user.kelompok_tani}`
        : '';
    const metode = item.jenis_produk?.metode_perbanyakan
        ? LABEL_METODE_PERBANYAKAN[item.jenis_produk.metode_perbanyakan]
        : null;

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-2.5">
                {/* Header Card: Nama & Status Verifikasi */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <TreeDeciduous className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="truncate text-sm font-bold text-foreground"
                                title={item.nama_jenis}
                            >
                                <EntityLink
                                    kind={ENTITY_KIND.JENIS_PRODUK}
                                    id={item.jenis_id}
                                    nama={item.nama_jenis}
                                >
                                    {item.nama_jenis}
                                </EntityLink>
                            </h3>
                            <p className="truncate text-[11px] text-muted-foreground">
                                {item.jenis_produk?.kategori_produk
                                    ?.nama_kategori || 'Bibit'}
                                {metode ? ` • Metode: ${metode}` : ''}
                            </p>
                        </div>
                    </div>
                    <Badge
                        variant={varianBadgeStatusVerifikasi(item.status)}
                        className="shrink-0"
                    >
                        {labelStatusBibit(item.status)}
                    </Badge>
                </div>

                {/* Metadata: Lahan, Petani, Terdaftar */}
                <div className="flex flex-col gap-1.5 border-t border-border/40 pt-2.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5 truncate">
                        <Trees className="size-3.5 shrink-0 text-muted-foreground" />
                        <EntityLink
                            kind={ENTITY_KIND.LAHAN}
                            id={item.lahan?.id ?? item.lahan_id}
                            nama={namaLahan}
                            className="truncate font-medium text-foreground"
                        >
                            {namaLahan}
                        </EntityLink>
                        <span className="text-muted-foreground/40">•</span>
                        <EntityLink
                            kind={ENTITY_KIND.KECAMATAN}
                            id={item.lahan?.kecamatan_id}
                            nama={namaKec}
                            className="truncate text-[11px] text-muted-foreground"
                        >
                            {namaKec ? `Kec. ${namaKec}` : 'Kecamatan -'}
                        </EntityLink>
                    </div>

                    {!isPetani && (
                        <div className="flex items-center gap-1.5 truncate">
                            <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
                            <EntityLink
                                kind={ENTITY_KIND.PETANI}
                                id={item.lahan?.user?.id}
                                nama={namaPetani}
                                className="truncate font-medium text-foreground"
                            >
                                {namaPetani || '-'}
                            </EntityLink>
                            {poktan && (
                                <>
                                    <span className="text-muted-foreground/40">
                                        •
                                    </span>
                                    <span className="truncate text-[11px] text-muted-foreground">
                                        {poktan}
                                    </span>
                                </>
                            )}
                        </div>
                    )}

                    {item.created_at && (
                        <div className="flex items-center gap-1.5 truncate tabular-nums">
                            <Calendar className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate text-[11px] text-muted-foreground">
                                Terdaftar {item.created_at}
                            </span>
                        </div>
                    )}
                </div>

                {/* Dimensi Bibit: angka tabular, bukan bar persen */}
                <div className="grid grid-cols-3 gap-2 border-t border-border/40 pt-2.5 text-xs tabular-nums">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">
                            Tinggi
                        </span>
                        <span className="font-bold text-primary">
                            {item.tinggi_bibit_cm ?? 0} cm
                        </span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">
                            Umur
                        </span>
                        <span className="font-semibold text-foreground">
                            {item.umur_bulan ?? 0} Bulan
                        </span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">
                            Stok
                        </span>
                        <span className="font-semibold text-foreground">
                            {(item.stok_bibit ?? 0).toLocaleString('id-ID')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Footer Card: Luas Lahan & Aksi */}
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                <span className="text-[10px] tabular-nums">
                    Luas:{' '}
                    {item.lahan?.luas_lahan
                        ? `${Number(item.lahan.luas_lahan).toLocaleString('id-ID')} m²`
                        : '-'}
                </span>

                <div className="flex items-center gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onViewDetail(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Rincian Bibit Pohon"
                    >
                        <Eye className="size-3.5" />
                    </Button>
                    {!isPetani && (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onEdit(item)}
                                style={
                                    highlightEdit
                                        ? {
                                              animation:
                                                  'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                              animationDelay: `${Math.min(index * 65, 650)}ms`,
                                          }
                                        : undefined
                                }
                                className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:text-foreground"
                                title="Ubah Bibit Pohon"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            {canDelete && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => onDelete(item)}
                                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                    title="Hapus Bibit Pohon"
                                >
                                    <Trash2 className="size-3.5" />
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default BibitPohonCard;
