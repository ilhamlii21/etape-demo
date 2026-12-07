import { Link } from '@inertiajs/react';
import {
    Building,
    CheckCircle2,
    ChevronDown,
    Clock,
    Edit2,
    MapPin,
    Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { cleanKecamatan } from '@/lib/utils';
import type { ChapterPasar } from '@/types/dashboard';

interface ChapterPasarDetailDrawerProps {
    detailChapter: ChapterPasar | null;
    onClose: () => void;
    onEdit: (chapter: ChapterPasar) => void;
    onDelete: (chapter: ChapterPasar) => void;
}

export function ChapterPasarDetailDrawer({
    detailChapter,
    onClose,
    onEdit,
    onDelete,
}: ChapterPasarDetailDrawerProps) {
    const [isPendingOpen, setIsPendingOpen] = useState(false);

    if (!detailChapter) {
        return null;
    }

    const hasPending = (detailChapter.pending_count ?? 0) > 0;
    const statusLabel = hasPending
        ? `${detailChapter.pending_count} Perlu Verifikasi`
        : 'Normal';
    const pendingReports = detailChapter.pending_reports || [];
    const admin = detailChapter.admin_penanggung_jawab;

    return (
        <SlideOverDrawer
            isOpen={Boolean(detailChapter)}
            onClose={onClose}
            title={detailChapter.nama || 'Detail Chapter'}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(detailChapter)}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Trash2 className="size-3.5" />
                        <span>Hapus</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(detailChapter)}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Edit2 className="size-3.5" />
                        <span>Ubah</span>
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 text-xs">
                {/* 1. Meta & Status Bar */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="text-muted-foreground">
                        Terdaftar:{' '}
                        <span className="font-semibold text-foreground">
                            {detailChapter.created_at || '-'}
                        </span>
                    </span>
                    {hasPending ? (
                        <Link
                            href={`/dashboard/pelaporan?tab=Perlu%20Verifikasi&chapter=${detailChapter.id}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground transition-opacity hover:opacity-85"
                            title="Buka Pusat Pelaporan difilter berdasarkan Chapter ini"
                        >
                            <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                            <span>{statusLabel}</span>
                        </Link>
                    ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-success-border bg-status-success px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-success-foreground">
                            <span className="size-1.5 shrink-0 rounded-full bg-status-success-foreground" />
                            <span>Normal</span>
                        </span>
                    )}
                </div>

                {/* 2. Bento Grid 4 Metrik */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Kecamatan
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {detailChapter.total_kecamatan ??
                                    detailChapter.kecamatan?.length ??
                                    0}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Wilayah
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Petani Mitra
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {detailChapter.total_petani ?? 0}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Orang
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Lahan
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {detailChapter.total_lahan ?? 0}
                            </span>
                            <span className="truncate text-[11px] text-muted-foreground">
                                Petak (
                                {Number(
                                    detailChapter.total_luas_lahan ?? 0,
                                ).toLocaleString('id-ID')}{' '}
                                m²)
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Stok Pasokan
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {Number(
                                    detailChapter.total_stok_ton ?? 0,
                                ).toLocaleString('id-ID', {
                                    minimumFractionDigits:
                                        (detailChapter.total_stok_ton || 0) %
                                            1 ===
                                        0
                                            ? 0
                                            : 1,
                                })}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Ton
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. Panel Status Verifikasi Pengajuan (Default Collapsed) */}
                <div className="flex flex-col rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <button
                        type="button"
                        onClick={() => setIsPendingOpen(!isPendingOpen)}
                        className="flex w-full cursor-pointer items-center justify-between text-left select-none"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <Clock className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="text-xs font-semibold text-foreground">
                                Verifikasi Pengajuan
                            </span>
                            {pendingReports.length > 0 && (
                                <span className="py-0.2 rounded border border-status-warning-border bg-status-warning px-1.5 text-[10px] font-bold text-status-warning-foreground tabular-nums">
                                    {pendingReports.length}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1.5">
                            {pendingReports.length > 0 && (
                                <Link
                                    href={`/dashboard/pelaporan?tab=Perlu%20Verifikasi&chapter=${detailChapter.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline"
                                    title="Buka Pusat Pelaporan difilter berdasarkan Chapter ini"
                                >
                                    Pelaporan
                                </Link>
                            )}
                            <ChevronDown
                                className={`size-3.5 text-muted-foreground transition-transform duration-150 ${
                                    isPendingOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </div>
                    </button>

                    {isPendingOpen && (
                        <div className="mt-2 border-t border-border/60 pt-2">
                            {pendingReports.length > 0 ? (
                                <div className="flex flex-col divide-y divide-border/60">
                                    {pendingReports.map((report) => (
                                        <Link
                                            key={report.id}
                                            href={`/dashboard/pelaporan?tab=Perlu%20Verifikasi&id=${report.id}`}
                                            className="group -mx-1.5 flex items-center justify-between rounded-md px-1.5 py-1.5 text-xs transition-colors hover:bg-muted/50"
                                            title="Buka dokumen pengajuan ini di Pusat Pelaporan"
                                        >
                                            <div className="flex min-w-0 flex-col gap-0.5 pr-2">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
                                                        {report.petani_nama}
                                                    </span>
                                                    <span className="py-0.2 rounded border border-border/80 bg-muted/60 px-1.5 text-[9px] font-semibold text-muted-foreground">
                                                        {report.tipe_label}
                                                    </span>
                                                </div>
                                                <span className="truncate text-[11px] text-muted-foreground">
                                                    {report.jenis}
                                                </span>
                                            </div>
                                            <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                                                {report.created_at_formatted}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
                                    <CheckCircle2 className="size-3.5 shrink-0 text-muted-foreground" />
                                    <span>Tidak ada pengajuan menunggu.</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* 4. Penanggung Jawab */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center gap-2">
                        <Building className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="text-xs font-semibold text-foreground">
                            Penanggung Jawab
                        </span>
                    </div>
                    {admin ? (
                        <div className="flex min-w-0 items-center gap-2">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/60 text-[11px] font-bold text-muted-foreground">
                                {admin.nama?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.ADMIN}
                                        id={admin.id}
                                        nama={admin.nama}
                                    >
                                        {admin.nama}
                                    </EntityLink>
                                </p>
                                <p className="truncate text-[11px] text-muted-foreground">
                                    {admin.email}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <span className="text-[11px] text-muted-foreground">
                            Belum ditugaskan
                        </span>
                    )}
                </div>

                {/* 5. Cakupan Wilayah Kecamatan */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0" />
                            <span className="text-xs font-semibold text-foreground">
                                Wilayah Binaan
                            </span>
                        </div>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                            {detailChapter.kecamatan?.length || 0} Kecamatan
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {(detailChapter.kecamatan || []).length > 0 ? (
                            (detailChapter.kecamatan || []).map((k) => (
                                <span
                                    key={k.id}
                                    className="inline-flex items-center rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                                >
                                    <EntityLink
                                        kind={ENTITY_KIND.KECAMATAN}
                                        id={k.id}
                                        nama={k.nama}
                                    >
                                        {cleanKecamatan(k.nama)}
                                    </EntityLink>
                                </span>
                            ))
                        ) : (
                            <span className="text-[11px] text-muted-foreground italic">
                                Belum ada kecamatan terhubung.
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </SlideOverDrawer>
    );
}
