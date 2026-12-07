import { Edit2, Eye, Store, Trash2 } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { ChapterPasar } from '@/types/dashboard';

interface ChapterPasarCardProps {
    chapter: ChapterPasar;
    index: number;
    highlightEdit: boolean;
    onViewDetail: (chapter: ChapterPasar) => void;
    onEdit: (chapter: ChapterPasar) => void;
    onDelete: (chapter: ChapterPasar) => void;
}

export function ChapterPasarCard({
    chapter,
    index,
    highlightEdit,
    onViewDetail,
    onEdit,
    onDelete,
}: ChapterPasarCardProps) {
    const hasPending = (chapter.pending_count ?? 0) > 0;
    const statusLabel = hasPending
        ? `${chapter.pending_count} Perlu Verifikasi`
        : 'Normal';
    const kecamatan = chapter.kecamatan || [];
    const admin = chapter.admin_penanggung_jawab;
    const stokTon = Number(chapter.total_stok_ton || 0);

    return (
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150">
            <div className="flex flex-col gap-3">
                {/* Blok 1: Identitas Chapter */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <Store className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="truncate text-sm leading-tight font-bold text-foreground"
                                title={chapter.nama}
                            >
                                {chapter.nama.startsWith('Chapter')
                                    ? chapter.nama
                                    : `Chapter ${chapter.nama}`}
                            </h3>
                            <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground tabular-nums">
                                {chapter.created_at
                                    ? `Sejak ${chapter.created_at}`
                                    : `${kecamatan.length} Kecamatan`}
                            </p>
                        </div>
                    </div>

                    {/* Badge hanya dirender saat ada pengajuan yang perlu verifikasi */}
                    {hasPending && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                            <span>{statusLabel}</span>
                        </span>
                    )}
                </div>

                {/* Blok 2: Penanggung Jawab */}
                {admin ? (
                    <div
                        className="flex min-w-0 items-center gap-2"
                        title={`${admin.nama} • ${admin.email}`}
                    >
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/60 text-[10px] font-bold text-muted-foreground">
                            {admin.nama?.charAt(0).toUpperCase() || 'A'}
                        </div>
                        <span className="truncate text-xs font-semibold text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.ADMIN}
                                id={admin.id}
                                nama={admin.nama}
                            >
                                {admin.nama}
                            </EntityLink>
                        </span>
                    </div>
                ) : (
                    <span className="text-[11px] text-muted-foreground">
                        Belum ditugaskan
                    </span>
                )}

                {/* Blok 3: Metrik Operasional */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3.5 border-t border-border/60 pt-3">
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Kecamatan
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {kecamatan.length} Kecamatan
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                Wilayah
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[11px] leading-none font-medium text-muted-foreground">
                            Petani Mitra
                        </p>
                        <div className="mt-1.5 flex flex-col gap-0.5 leading-none">
                            <span className="text-sm font-bold text-foreground tabular-nums">
                                {chapter.total_petani || 0} Petani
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
                                {chapter.total_lahan || 0} Petak
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground tabular-nums">
                                {Number(
                                    chapter.total_luas_lahan || 0,
                                ).toLocaleString('id-ID')}{' '}
                                m²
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
                    onClick={() => onViewDetail(chapter)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Lihat Rincian Chapter"
                    aria-label="Lihat Rincian Chapter"
                >
                    <Eye className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(chapter)}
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
                    title="Ubah Chapter"
                    aria-label="Ubah Chapter"
                >
                    <Edit2 className="size-3.5" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(chapter)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                    title="Hapus Chapter"
                    aria-label="Hapus Chapter"
                >
                    <Trash2 className="size-3.5" />
                </Button>
            </div>
        </div>
    );
}
