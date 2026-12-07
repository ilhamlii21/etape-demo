import { Link } from '@inertiajs/react';
import {
    Building,
    CheckCircle2,
    ChevronDown,
    Clock,
    Edit2,
    Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatKecamatan } from '@/lib/utils';
import type { Kecamatan } from '@/types/dashboard';

interface KecamatanDetailDrawerProps {
    detailKecamatan: Kecamatan | null;
    onClose: () => void;
    onEdit: (kecamatan: Kecamatan) => void;
    onDelete: (kecamatan: Kecamatan) => void;
}

export function KecamatanDetailDrawer({
    detailKecamatan,
    onClose,
    onEdit,
    onDelete,
}: KecamatanDetailDrawerProps) {
    const [isPendingOpen, setIsPendingOpen] = useState(false);

    if (!detailKecamatan) {
        return null;
    }

    const totalPetak = detailKecamatan.total_lahan ?? 0;
    const luasTotal = detailKecamatan.total_luas_lahan ?? 0;
    const luasProduktif = detailKecamatan.total_luas_produktif ?? 0;
    const stok = detailKecamatan.total_stok ?? 0;
    const pendingLahan = detailKecamatan.pending_count ?? 0;
    const hasPending = pendingLahan > 0;
    const statusLabel =
        detailKecamatan.status_label ||
        (hasPending ? `${pendingLahan} Belum Verifikasi` : 'Normal');
    const chapterName = detailKecamatan.chapter_pasar?.nama;
    const pendingReports = detailKecamatan.pending_reports || [];

    return (
        <SlideOverDrawer
            isOpen={Boolean(detailKecamatan)}
            onClose={onClose}
            title={formatKecamatan(detailKecamatan.nama)}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(detailKecamatan)}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Trash2 className="size-3.5" />
                        <span>Hapus Kecamatan</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(detailKecamatan)}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Edit2 className="size-3.5" />
                        <span>Ubah Kecamatan</span>
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 text-xs">
                {/* 1. Meta & Status Bar */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="text-muted-foreground">
                        {detailKecamatan.created_at
                            ? `Sejak ${detailKecamatan.created_at}`
                            : '-'}
                    </span>
                    {hasPending ? (
                        <Link
                            href={`/dashboard/lahan?tab=Belum%20Verifikasi&kecamatan=${detailKecamatan.id}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-status-warning-foreground transition-opacity hover:opacity-85"
                            title="Buka Data Lahan difilter status Belum Verifikasi di kecamatan ini"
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
                            Petani Mitra
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {detailKecamatan.total_petani ?? 0}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Petani
                            </span>
                        </div>
                    </div>

                    <Link
                        href={`/dashboard/lahan?kecamatan=${detailKecamatan.id}`}
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Data Lahan di kecamatan ini"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
                            Total Lahan
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                                {totalPetak}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Petak &rarr;
                            </span>
                        </div>
                    </Link>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Luas Produktif
                        </span>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-foreground">
                                    {Number(luasProduktif).toLocaleString(
                                        'id-ID',
                                    )}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    m²
                                </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                                dari {Number(luasTotal).toLocaleString('id-ID')}{' '}
                                m² total
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Stok
                        </span>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-foreground">
                                    {Number(stok).toLocaleString('id-ID', {
                                        minimumFractionDigits:
                                            stok % 1 === 0 ? 0 : 1,
                                    })}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    Ton
                                </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                                Siap Panen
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
                                    href={`/dashboard/pelaporan?tab=Perlu%20Verifikasi&kecamatan=${detailKecamatan.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline"
                                    title="Buka Pusat Pelaporan difilter berdasarkan Kecamatan ini"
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

                {/* 4. Informasi Wilayah */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Building className="size-3.5 shrink-0" />
                        <span className="text-xs font-semibold text-foreground">
                            Informasi Wilayah
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-0.5">
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Kecamatan
                            </span>
                            <p className="font-semibold text-foreground">
                                {formatKecamatan(detailKecamatan.nama)}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Induk Chapter
                            </span>
                            <p className="font-semibold text-foreground">
                                {chapterName ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={detailKecamatan.chapter_pasar_id}
                                        nama={chapterName}
                                    >
                                        {chapterName.startsWith('Chapter')
                                            ? chapterName
                                            : `Chapter ${chapterName}`}
                                    </EntityLink>
                                ) : (
                                    <span className="font-normal text-muted-foreground">
                                        Tanpa Induk
                                    </span>
                                )}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Total Luas Lahan
                            </span>
                            <p className="font-semibold text-foreground tabular-nums">
                                {Number(luasTotal).toLocaleString('id-ID')} m²
                            </p>
                        </div>
                        <div className="col-span-2 border-t border-border/50 pt-2">
                            <span className="text-[11px] text-muted-foreground">
                                Sebaran Status Petak
                            </span>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 tabular-nums">
                                <span className="inline-flex items-center gap-1 rounded-md border border-status-success-border bg-status-success px-2 py-0.5 text-[10px] font-semibold text-status-success-foreground">
                                    <span className="size-1.5 shrink-0 rounded-full bg-status-success-foreground" />
                                    <span>
                                        {detailKecamatan.lahan_aktif_count || 0}{' '}
                                        Aktif
                                    </span>
                                </span>
                                {pendingLahan > 0 ? (
                                    <Link
                                        href={`/dashboard/lahan?tab=Belum%20Verifikasi&kecamatan=${detailKecamatan.id}`}
                                        className="inline-flex items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold text-status-warning-foreground transition-opacity hover:opacity-85"
                                        title="Buka lahan belum verifikasi"
                                    >
                                        <span className="size-1.5 shrink-0 rounded-full bg-status-warning-foreground" />
                                        <span>
                                            {pendingLahan} Belum Verifikasi
                                        </span>
                                    </Link>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                        <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
                                        <span>0 Belum Verifikasi</span>
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
                                    <span>
                                        {detailKecamatan.lahan_inaktif_count ||
                                            0}{' '}
                                        Inaktif
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default KecamatanDetailDrawer;
