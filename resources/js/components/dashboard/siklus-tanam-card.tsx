import {
    Calendar,
    Edit2,
    Eye,
    Sprout,
    Trash2,
    Trees,
    User as UserIcon,
} from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { cleanKecamatan, getProgressColorTokens } from '@/lib/utils';
import type { Produk } from '@/types/dashboard';

interface SiklusTanamCardProps {
    item: Produk;
    index: number;
    isPetani: boolean;
    highlightEdit: boolean;
    onViewDetail: (item: Produk) => void;
    onEdit: (item: Produk) => void;
    onDelete: (item: Produk) => void;
}

export function SiklusTanamCard({
    item,
    index,
    isPetani,
    highlightEdit,
    onViewDetail,
    onEdit,
    onDelete,
}: SiklusTanamCardProps) {
    const prog = item.progress_tanam || 0;
    const tokens = getProgressColorTokens(prog, item.estimasi_panen);
    const isReady = prog >= 100 || item.status_stok === 'Tersedia';
    const namaLahan = item.lahan?.nama_lahan || 'Lahan';
    const namaKec = cleanKecamatan(item.lahan?.kecamatan?.nama);
    const namaPetani = item.lahan?.user?.nama;
    const poktan = item.lahan?.user?.kelompok_tani
        ? `Poktan ${item.lahan.user.kelompok_tani}`
        : '';

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-2.5">
                {/* Header Card: Nama & Status */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Sprout className="size-4" />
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
                                    ?.nama_kategori || 'Jenis'}{' '}
                                • {item.pola_panen || 'Sekali Panen'}
                            </p>
                        </div>
                    </div>
                    <span
                        className="py-0.2 inline-flex shrink-0 items-center gap-1 rounded border px-1.5 text-[10px] font-bold"
                        style={tokens.badgeStyle}
                    >
                        <span
                            className="size-1.5 rounded-full"
                            style={tokens.dotStyle}
                        />
                        {isReady
                            ? 'Siap Panen'
                            : item.estimasi_panen || 'Fase Tanam'}
                    </span>
                </div>

                {/* Metadata: Lahan, Petani, & Tanggal */}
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

                    <div className="flex items-center gap-1.5 truncate tabular-nums">
                        <Calendar className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate font-medium text-foreground">
                            Tanam {item.tanggal_tanam || '-'}
                        </span>
                        {item.umur_hst && item.umur_hst !== '-' && (
                            <>
                                <span className="text-muted-foreground/40">
                                    •
                                </span>
                                <span className="truncate text-[11px] text-muted-foreground">
                                    {item.umur_hst}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Progres Panen Bar */}
                <div className="flex flex-col gap-1 border-t border-border/40 pt-2 text-xs tabular-nums">
                    <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">
                            Progres: {prog}%
                        </span>
                        <span className={`font-semibold ${tokens.textClass}`}>
                            {item.estimasi_panen || '-'}
                        </span>
                    </div>
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="progress-bar-continuous h-full w-full rounded-full transition-all duration-300"
                            style={{
                                clipPath: `inset(0 calc(100% - ${Math.min(100, Math.max(0, prog))}%) 0 0 round 9999px)`,
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Footer Card: Populasi & Aksi */}
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                <div className="flex flex-col tabular-nums">
                    <span className="text-sm font-bold text-foreground tabular-nums">
                        {item.populasi?.toLocaleString('id-ID')} Batang
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                        Luas:{' '}
                        {item.lahan?.luas_lahan
                            ? `${Number(item.lahan.luas_lahan).toLocaleString('id-ID')} m²`
                            : '-'}
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onViewDetail(item)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Lihat Detail Siklus"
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
                                title="Ubah Siklus Tanam"
                            >
                                <Edit2 className="size-3.5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onDelete(item)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                title="Hapus Siklus Tanam"
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
