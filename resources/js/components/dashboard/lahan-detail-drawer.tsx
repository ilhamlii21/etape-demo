import { Link } from '@inertiajs/react';
import {
    Building,
    CheckCircle2,
    ChevronDown,
    Clock,
    Edit2,
    Sprout,
    Trash2,
    Trees,
    User as UserIcon,
} from 'lucide-react';
import React, { useState } from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { kelasBadgeStatusLahan, labelStatusLahan } from '@/constants/statuses';
import { formatKecamatan } from '@/lib/utils';
import type { Lahan } from '@/types/dashboard';

interface LahanDetailDrawerProps {
    detailLahan: Lahan | { lahan: Lahan; code?: string } | null;
    canManageLahan: boolean;
    onClose: () => void;
    onEdit: (lahan: Lahan) => void;
    onDelete: (lahan: Lahan) => void;
}

export function LahanDetailDrawer({
    detailLahan,
    canManageLahan,
    onClose,
    onEdit,
    onDelete,
}: LahanDetailDrawerProps) {
    const [isPendingOpen, setIsPendingOpen] = useState(false);
    const [isSiklusOpen, setIsSiklusOpen] = useState(false);

    if (!detailLahan) {
        return null;
    }

    const l = 'lahan' in detailLahan ? detailLahan.lahan : detailLahan;
    const statusText = labelStatusLahan(l.status_lahan);
    const statusClass = kelasBadgeStatusLahan(l.status_lahan);
    const pendingReports = l.pending_reports || [];
    const siklusAktif = l.siklus_aktif || [];
    const farmerName = l.user?.nama || 'Petani Mitra';
    const chapterName = l.kecamatan?.chapter_pasar?.nama;
    const produksiTon = Number(l.produksi_ton || 0);

    return (
        <SlideOverDrawer
            isOpen={Boolean(detailLahan)}
            onClose={onClose}
            title={l.nama_lahan || 'Detail Lahan'}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    {canManageLahan && (
                        <>
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => onDelete(l)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Hapus Lahan</span>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onEdit(l)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Edit2 className="size-3.5" />
                                <span>Ubah Lahan</span>
                            </Button>
                        </>
                    )}
                </div>
            }
        >
            <div className="flex flex-col gap-3 text-xs">
                {/* 1. Meta & Status Bar */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="text-muted-foreground">
                        {l.created_at ? `Sejak ${l.created_at}` : '-'}
                    </span>
                    <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${statusClass}`}
                    >
                        {statusText}
                    </span>
                </div>

                {/* 2. Bento Grid 4 Metrik */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Luas Area
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {Number(l.luas_lahan).toLocaleString('id-ID')}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                m²
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Kapasitas Tanaman
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-bold text-foreground">
                                {l.kapasitas
                                    ? Number(l.kapasitas).toLocaleString(
                                          'id-ID',
                                      )
                                    : '-'}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Batang
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Menuju Panen
                        </span>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <span className="text-lg font-bold text-foreground">
                                {l.menuju_panen ||
                                    (l.is_idle ? 'Lahan Idle' : '-')}
                            </span>
                            <span className="truncate text-[10px] text-muted-foreground">
                                {l.menuju_panen_jenis ||
                                    (l.is_idle
                                        ? 'Tanpa Siklus Aktif'
                                        : 'Siklus Tanam')}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Total Produksi
                        </span>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-foreground">
                                    {produksiTon.toLocaleString('id-ID', {
                                        minimumFractionDigits:
                                            produksiTon % 1 === 0 ? 0 : 1,
                                    })}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    Ton
                                </span>
                            </div>
                            <span className="truncate text-[10px] text-muted-foreground">
                                {l.panen_terakhir
                                    ? `Panen ${l.panen_terakhir}`
                                    : 'Siap Panen'}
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
                                    href="/dashboard/pelaporan?tab=Perlu%20Verifikasi"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline"
                                    title="Buka Pusat Pelaporan"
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

                {/* 4. Panel Siklus Tanam Aktif (Default Collapsed) */}
                <div className="flex flex-col rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <button
                        type="button"
                        onClick={() => setIsSiklusOpen(!isSiklusOpen)}
                        className="flex w-full cursor-pointer items-center justify-between text-left select-none"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <Sprout className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="text-xs font-semibold text-foreground">
                                Siklus Tanam di Lahan Ini
                            </span>
                            {siklusAktif.length > 0 && (
                                <span className="py-0.2 rounded border border-border/80 bg-muted px-1.5 text-[10px] font-bold text-foreground tabular-nums">
                                    {siklusAktif.length}
                                </span>
                            )}
                        </div>
                        <ChevronDown
                            className={`size-3.5 text-muted-foreground transition-transform duration-150 ${
                                isSiklusOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    {isSiklusOpen && (
                        <div className="mt-2 border-t border-border/60 pt-2">
                            {siklusAktif.length > 0 ? (
                                <div className="flex flex-col divide-y divide-border/60">
                                    {siklusAktif.map((siklus) => (
                                        <Link
                                            key={siklus.id}
                                            href={`/dashboard/siklus-tanam?id=${siklus.id}`}
                                            className="group -mx-1.5 flex items-center justify-between rounded-md px-1.5 py-1.5 text-xs transition-colors hover:bg-muted/50"
                                            title="Buka detail siklus tanam"
                                        >
                                            <div className="flex min-w-0 flex-col gap-0.5 pr-2">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
                                                        {siklus.nama_jenis}
                                                    </span>
                                                    <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                                                        {siklus.populasi
                                                            ? `${siklus.populasi.toLocaleString('id-ID')} Btg`
                                                            : ''}
                                                    </span>
                                                </div>
                                                <span className="truncate text-[11px] text-muted-foreground tabular-nums">
                                                    Tanam:{' '}
                                                    {siklus.tanggal_tanam}
                                                </span>
                                            </div>
                                            <span className="shrink-0 text-[10px] font-bold text-foreground tabular-nums">
                                                {siklus.countdown}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
                                    <Trees className="size-3.5 shrink-0 text-muted-foreground" />
                                    <span>
                                        Belum ada siklus tanam aktif di lahan
                                        ini.
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* 5. Informasi Pemilik & Wilayah */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <UserIcon className="size-3.5 shrink-0" />
                        <span className="text-xs font-semibold text-foreground">
                            Petani Pemilik
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-0.5">
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Nama Petani
                            </span>
                            <p className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={l.user_id}
                                    nama={farmerName}
                                >
                                    {farmerName}
                                </EntityLink>
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Kelompok Tani
                            </span>
                            <p className="font-semibold text-foreground">
                                {l.user?.kelompok_tani
                                    ? `Poktan ${l.user.kelompok_tani}`
                                    : 'Mandiri'}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Email
                            </span>
                            <p className="truncate font-medium text-foreground">
                                {l.user?.email || '-'}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Kontak
                            </span>
                            <p className="font-medium text-foreground tabular-nums">
                                {l.user?.kontak || '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 6. Informasi Lokasi */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Building className="size-3.5 shrink-0" />
                        <span className="text-xs font-semibold text-foreground">
                            Lokasi Wilayah
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-0.5">
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Kecamatan
                            </span>
                            <p className="font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.KECAMATAN}
                                    id={l.kecamatan_id}
                                    nama={l.kecamatan?.nama}
                                >
                                    {formatKecamatan(l.kecamatan?.nama)}
                                </EntityLink>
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
                                        id={l.kecamatan?.chapter_pasar_id}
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
                    </div>
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default LahanDetailDrawer;
