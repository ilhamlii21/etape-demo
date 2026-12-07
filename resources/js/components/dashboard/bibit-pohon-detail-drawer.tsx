import { Edit2, TreeDeciduous, Trash2 } from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    LABEL_METODE_PERBANYAKAN,
    labelStatusBibit,
    labelStatusLahan,
    labelStatusPengajuan,
    varianBadgeStatusVerifikasi,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { cleanKecamatan } from '@/lib/utils';
import type { BibitPohon } from '@/types/dashboard';

interface BibitPohonDetailDrawerProps {
    detailBibit: BibitPohon | null;
    isPetani: boolean;
    canDelete?: boolean;
    onClose: () => void;
    onEdit: (bibit: BibitPohon) => void;
    onDelete: (bibit: BibitPohon) => void;
    /** Pintasan ajukan laporan bibit; hanya dirender untuk peran petani. */
    onAjukanLaporan?: (bibit: BibitPohon) => void;
}

/** Satu baris definisi: label kiri, nilai kanan. */
function BarisInfo({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <span className="shrink-0 text-muted-foreground">{label}</span>
            <span className="min-w-0 truncate text-right font-medium text-foreground">
                {children}
            </span>
        </div>
    );
}

/**
 * BibitPohonDetailDrawer - Rincian satu baris bibit pohon.
 *
 * Sengaja tidak memuat bar progres: `hitungProgress()` bibit mengembalikan
 * sentimeter, sehingga bar 0-100% akan menjadi metafora palsu. Kesiapan
 * diwakili tiga angka tabular (tinggi, umur, stok).
 */
export function BibitPohonDetailDrawer({
    detailBibit,
    isPetani,
    canDelete = false,
    onClose,
    onEdit,
    onDelete,
    onAjukanLaporan,
}: BibitPohonDetailDrawerProps) {
    if (!detailBibit) {
        return null;
    }

    const metode = detailBibit.jenis_produk?.metode_perbanyakan
        ? LABEL_METODE_PERBANYAKAN[detailBibit.jenis_produk.metode_perbanyakan]
        : null;
    const namaLahan = detailBibit.lahan?.nama_lahan || 'Lahan Pertanian';

    // Laporan terbaru di atas; backend tidak menjamin urutan relasinya.
    const riwayat = [...(detailBibit.laporan_bibit ?? [])].sort((a, b) =>
        (b.tanggal_laporan || '').localeCompare(a.tanggal_laporan || ''),
    );

    return (
        <SlideOverDrawer
            isOpen={Boolean(detailBibit)}
            onClose={onClose}
            title={detailBibit.nama_jenis || 'Rincian Bibit Pohon'}
            subtitle="Rincian Bibit Pohon"
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    {isPetani ? (
                        onAjukanLaporan && (
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => onAjukanLaporan(detailBibit)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <TreeDeciduous className="size-3.5" />
                                <span>Laporan Bibit</span>
                            </Button>
                        )
                    ) : (
                        <>
                            {canDelete && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => onDelete(detailBibit)}
                                    className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                                >
                                    <Trash2 className="size-3.5" />
                                    <span>Hapus Bibit Pohon</span>
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onEdit(detailBibit)}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Edit2 className="size-3.5" />
                                <span>Ubah Bibit Pohon</span>
                            </Button>
                        </>
                    )}
                </div>
            }
        >
            <div className="flex flex-col gap-4 text-xs">
                {/* 1. Meta Bar: terdaftar & status verifikasi */}
                <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5 tabular-nums">
                    <span className="text-muted-foreground">
                        Terdaftar{' '}
                        <span className="font-semibold text-foreground">
                            {detailBibit.created_at || '-'}
                        </span>
                    </span>
                    <Badge
                        variant={varianBadgeStatusVerifikasi(
                            detailBibit.status,
                        )}
                        className="shrink-0"
                    >
                        {labelStatusBibit(detailBibit.status)}
                    </Badge>
                </div>

                {/* 2. Bento Grid 3 Metrik Dimensi Bibit */}
                <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Tinggi
                        </span>
                        <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                            <span className="text-lg font-bold text-primary">
                                {detailBibit.tinggi_bibit_cm ?? 0}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                cm
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Umur
                        </span>
                        <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                            <span className="text-lg font-bold text-foreground">
                                {detailBibit.umur_bulan ?? 0}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Bulan
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Stok
                        </span>
                        <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                            <span className="text-lg font-bold text-foreground">
                                {(detailBibit.stok_bibit ?? 0).toLocaleString(
                                    'id-ID',
                                )}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Batang
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. Jenis Bibit */}
                <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="font-semibold text-foreground">
                        Jenis Bibit
                    </span>
                    <BarisInfo label="Kategori Produk">
                        {detailBibit.jenis_produk?.kategori_produk
                            ?.nama_kategori || '-'}
                    </BarisInfo>
                    <BarisInfo label="Metode Perbanyakan">
                        {metode ?? '-'}
                    </BarisInfo>
                </div>

                {/* 4. Lahan & Petani. Nama lahan jadi tautan aktif, bukan teks pasif
                    (DESIGN.md bab 3.A). */}
                <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="font-semibold text-foreground">
                        Lahan & Petani
                    </span>
                    <EntityLink
                        kind={ENTITY_KIND.LAHAN}
                        id={detailBibit.lahan?.id ?? detailBibit.lahan_id}
                        nama={namaLahan}
                        className="flex items-center gap-1.5 font-semibold text-foreground"
                    >
                        <span className="truncate">{namaLahan}</span>
                    </EntityLink>
                    <BarisInfo label="Kecamatan">
                        <EntityLink
                            kind={ENTITY_KIND.KECAMATAN}
                            id={detailBibit.lahan?.kecamatan_id}
                            nama={detailBibit.lahan?.kecamatan?.nama}
                        >
                            {cleanKecamatan(
                                detailBibit.lahan?.kecamatan?.nama,
                            ) || '-'}
                        </EntityLink>
                    </BarisInfo>
                    <BarisInfo label="Chapter Pasar">
                        <EntityLink
                            kind={ENTITY_KIND.CHAPTER}
                            id={detailBibit.lahan?.kecamatan?.chapter_pasar_id}
                            nama={
                                detailBibit.lahan?.kecamatan?.chapter_pasar
                                    ?.nama
                            }
                        >
                            {detailBibit.lahan?.kecamatan?.chapter_pasar
                                ?.nama || '-'}
                        </EntityLink>
                    </BarisInfo>
                    <BarisInfo label="Petani">
                        <EntityLink
                            kind={ENTITY_KIND.PETANI}
                            id={detailBibit.lahan?.user?.id}
                            nama={detailBibit.lahan?.user?.nama}
                        >
                            {detailBibit.lahan?.user?.nama || '-'}
                        </EntityLink>
                    </BarisInfo>
                    <BarisInfo label="Kelompok Tani">
                        {detailBibit.lahan?.user?.kelompok_tani
                            ? `Poktan ${detailBibit.lahan.user.kelompok_tani}`
                            : 'Mandiri'}
                    </BarisInfo>
                    <div className="flex items-baseline justify-between gap-3 tabular-nums">
                        <span className="shrink-0 text-muted-foreground">
                            Luas Lahan
                        </span>
                        <span className="font-medium text-foreground">
                            {detailBibit.lahan?.luas_lahan
                                ? `${Number(detailBibit.lahan.luas_lahan).toLocaleString('id-ID')} m²`
                                : '-'}
                        </span>
                    </div>
                    <BarisInfo label="Status Lahan">
                        {labelStatusLahan(detailBibit.lahan?.status_lahan)}
                    </BarisInfo>
                </div>

                {/* 5. Riwayat Laporan Bibit */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">
                            Riwayat Laporan Bibit
                        </span>
                        {riwayat.length > 0 && (
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                                {riwayat.length} Laporan
                            </span>
                        )}
                    </div>

                    {riwayat.length === 0 ? (
                        <p className="text-muted-foreground">
                            Belum ada laporan bibit.
                        </p>
                    ) : (
                        <ul className="flex flex-col divide-y divide-border/60">
                            {riwayat.map((laporan) => (
                                <li
                                    key={laporan.id}
                                    className="flex gap-2.5 py-2"
                                >
                                    {laporan.foto_url ? (
                                        <a
                                            href={laporan.foto_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group relative size-11 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/40"
                                            title="Buka dokumentasi foto"
                                        >
                                            <img
                                                src={laporan.foto_url}
                                                alt={`Dokumentasi laporan bibit ${laporan.tanggal_laporan}`}
                                                className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                                            />
                                        </a>
                                    ) : (
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-muted-foreground">
                                            <TreeDeciduous className="size-4" />
                                        </div>
                                    )}

                                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-foreground tabular-nums">
                                                {laporan.tanggal_laporan}
                                            </span>
                                            {laporan.pengajuan && (
                                                <Badge
                                                    variant={varianBadgeStatusVerifikasi(
                                                        laporan.pengajuan
                                                            .status,
                                                    )}
                                                    className="shrink-0"
                                                >
                                                    {labelStatusPengajuan(
                                                        laporan.pengajuan
                                                            .status,
                                                    )}
                                                </Badge>
                                            )}
                                        </div>
                                        {laporan.catatan && (
                                            <span className="line-clamp-2 text-muted-foreground">
                                                {laporan.catatan}
                                            </span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default BibitPohonDetailDrawer;
