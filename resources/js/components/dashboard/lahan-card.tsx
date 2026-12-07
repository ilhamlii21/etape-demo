import { Edit2, Eye, Trees, Trash2 } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { kelasBadgeStatusLahan, labelStatusLahan } from '@/constants/statuses';
import { formatKecamatan } from '@/lib/utils';
import type { Lahan } from '@/types/dashboard';

interface LahanCardProps {
    lahan: Lahan;
    code?: string;
    index: number;
    canManageLahan: boolean;
    highlightEdit: boolean;
    onViewDetail: (lahan: Lahan) => void;
    onEdit: (lahan: Lahan) => void;
    onDelete: (lahan: Lahan) => void;
}

export function LahanCard({
    lahan,
    index,
    canManageLahan,
    highlightEdit,
    onViewDetail,
    onEdit,
    onDelete,
}: LahanCardProps) {
    const statusText = labelStatusLahan(lahan.status_lahan);
    const statusClass = kelasBadgeStatusLahan(lahan.status_lahan);
    const chapterName = lahan.kecamatan?.chapter_pasar?.nama;
    const farmerName = lahan.user?.nama || 'Petani Mitra';
    const produksiTon = Number(lahan.produksi_ton || 0);

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-3">
                {/* Blok 1: Identitas Lahan */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Trees className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="truncate text-sm leading-tight font-bold text-foreground"
                                title={lahan.nama_lahan || 'Lahan Pertanian'}
                            >
                                {lahan.nama_lahan || 'Lahan Pertanian'}
                            </h3>
                            <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground tabular-nums">
                                {lahan.created_at
                                    ? `Sejak ${lahan.created_at}`
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${statusClass}`}
                    >
                        {statusText}
                    </span>
                </div>

                {/* Blok 2: Petani Pemilik */}
                <div className="flex min-w-0 items-center justify-between text-xs">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <span className="text-[11px] font-medium text-muted-foreground">
                            Petani:
                        </span>
                        <span className="truncate font-semibold text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.PETANI}
                                id={lahan.user_id}
                                nama={farmerName}
                            >
                                {farmerName}
                            </EntityLink>
                        </span>
                    </div>
                    {lahan.user?.kelompok_tani && (
                        <span className="shrink-0 truncate text-[10px] text-muted-foreground">
                            Poktan {lahan.user.kelompok_tani}
                        </span>
                    )}
                </div>

                {/* Blok 3: Metrik Operasional */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Kecamatan
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="truncate text-sm font-bold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.KECAMATAN}
                                    id={lahan.kecamatan_id}
                                    nama={lahan.kecamatan?.nama}
                                >
                                    {formatKecamatan(lahan.kecamatan?.nama)}
                                </EntityLink>
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                {chapterName
                                    ? chapterName.startsWith('Chapter')
                                        ? chapterName
                                        : `Chapter ${chapterName}`
                                    : 'Banyumas'}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Luas Area
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {Number(lahan.luas_lahan).toLocaleString(
                                    'id-ID',
                                )}{' '}
                                m²
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                {lahan.kapasitas
                                    ? `Kapasitas: ${Number(lahan.kapasitas).toLocaleString('id-ID')}`
                                    : 'Kapasitas fleksibel'}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Menuju Panen
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {lahan.menuju_panen ||
                                    (lahan.is_idle ? 'Lahan Idle' : '-')}
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                {lahan.menuju_panen_jenis ||
                                    (lahan.is_idle
                                        ? 'Tanpa Siklus Aktif'
                                        : 'Siklus Tanam')}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Produksi
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {produksiTon.toLocaleString('id-ID', {
                                    minimumFractionDigits:
                                        produksiTon % 1 === 0 ? 0 : 1,
                                })}{' '}
                                Ton
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                {lahan.panen_terakhir
                                    ? `Panen ${lahan.panen_terakhir}`
                                    : 'Siap Panen'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Blok 4: Aksi */}
            <div className="mt-3 flex items-center justify-end gap-1 border-t border-border/60 pt-2.5">
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewDetail(lahan)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Lihat Rincian Lahan"
                    aria-label="Lihat Rincian Lahan"
                >
                    <Eye className="size-3.5" />
                </Button>
                {canManageLahan && (
                    <>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onEdit(lahan)}
                            style={
                                highlightEdit
                                    ? {
                                          animation:
                                              'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                          animationDelay: `${Math.min(index * 65, 650)}ms`,
                                      }
                                    : undefined
                            }
                            className="h-7 w-7 p-0 text-muted-foreground opacity-80 transition-all duration-150 group-hover:opacity-100 hover:bg-muted hover:text-foreground hover:opacity-100"
                            title="Ubah Lahan"
                            aria-label="Ubah Lahan"
                        >
                            <Edit2 className="size-3.5" />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(lahan)}
                            className="h-7 w-7 p-0 text-muted-foreground opacity-80 group-hover:opacity-100 hover:bg-status-danger hover:text-status-danger-foreground hover:opacity-100"
                            title="Hapus Lahan"
                            aria-label="Hapus Lahan"
                        >
                            <Trash2 className="size-3.5" />
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}

export default LahanCard;
