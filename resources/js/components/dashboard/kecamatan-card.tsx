import { Building, Edit2, Eye, Trash2 } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatKecamatan } from '@/lib/utils';
import type { Kecamatan } from '@/types/dashboard';

interface KecamatanCardProps {
    kecamatan: Kecamatan;
    index: number;
    highlightEdit: boolean;
    onViewDetail: (kecamatan: Kecamatan) => void;
    onEdit: (kecamatan: Kecamatan) => void;
    onDelete: (kecamatan: Kecamatan) => void;
}

export function KecamatanCard({
    kecamatan,
    index,
    highlightEdit,
    onViewDetail,
    onEdit,
    onDelete,
}: KecamatanCardProps) {
    const hasPending = (kecamatan.pending_count ?? 0) > 0;
    const statusLabel =
        kecamatan.status_label ||
        (hasPending ? `${kecamatan.pending_count} Belum Verifikasi` : 'Normal');
    const luasLahan = Number(kecamatan.total_luas_lahan || 0);
    const luasProduktif = Number(kecamatan.total_luas_produktif || 0);
    const stokTon = Number(kecamatan.total_stok || 0);
    const chapterName = kecamatan.chapter_pasar?.nama;

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-3">
                {/* Blok 1: Identitas Kecamatan */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Building className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="truncate text-sm leading-tight font-bold text-foreground"
                                title={formatKecamatan(kecamatan.nama)}
                            >
                                {formatKecamatan(kecamatan.nama)}
                            </h3>
                            <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground tabular-nums">
                                {kecamatan.created_at
                                    ? `Sejak ${kecamatan.created_at}`
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    {/* Badge hanya dirender saat ada lahan yang perlu verifikasi */}
                    {hasPending && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                            <span>{statusLabel}</span>
                        </span>
                    )}
                </div>

                {/* Blok 2: Induk Chapter Pasar */}
                {chapterName ? (
                    <div
                        className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-foreground"
                        title={
                            chapterName.startsWith('Chapter')
                                ? chapterName
                                : `Chapter ${chapterName}`
                        }
                    >
                        <span className="text-[11px] font-medium text-muted-foreground">
                            Induk:
                        </span>
                        <span className="truncate">
                            <EntityLink
                                kind={ENTITY_KIND.CHAPTER}
                                id={kecamatan.chapter_pasar_id}
                                nama={chapterName}
                            >
                                {chapterName.startsWith('Chapter')
                                    ? chapterName
                                    : `Chapter ${chapterName}`}
                            </EntityLink>
                        </span>
                    </div>
                ) : (
                    <span className="text-[11px] text-muted-foreground">
                        Tanpa Induk
                    </span>
                )}

                {/* Blok 3: Metrik Operasional */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Petani Mitra
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {kecamatan.total_petani || 0} Petani
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                Terdaftar
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Lahan
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {kecamatan.total_lahan || 0} Petak
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground tabular-nums">
                                {luasLahan.toLocaleString('id-ID')} m²
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Luas Produktif
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {luasProduktif.toLocaleString('id-ID')} m²
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                Lahan Aktif
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Stok
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {stokTon.toLocaleString('id-ID', {
                                    minimumFractionDigits:
                                        stokTon % 1 === 0 ? 0 : 1,
                                })}{' '}
                                Ton
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                Siap Panen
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
                    onClick={() => onViewDetail(kecamatan)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Lihat Rincian Kecamatan"
                    aria-label="Lihat Rincian Kecamatan"
                >
                    <Eye className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(kecamatan)}
                    style={
                        highlightEdit
                            ? {
                                  animation:
                                      'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                  animationDelay: `${Math.min(index * 65, 650)}ms`,
                              }
                            : undefined
                    }
                    className="h-7 w-7 p-0 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground"
                    title="Ubah Kecamatan"
                    aria-label="Ubah Kecamatan"
                >
                    <Edit2 className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(kecamatan)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                    title="Hapus Kecamatan"
                    aria-label="Hapus Kecamatan"
                >
                    <Trash2 className="size-3.5" />
                </Button>
            </div>
        </div>
    );
}
