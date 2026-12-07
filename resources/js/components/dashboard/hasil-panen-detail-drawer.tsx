import {
    MapPin,
    Sprout,
    CheckCircle2,
    Clock,
    XCircle,
    ShieldCheck,
    FileText,
    Image as ImageIcon,
} from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { HasilPanenItem } from '@/types/dashboard';
import { SlideOverDrawer } from './slide-over-drawer';

interface HasilPanenDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    item: HasilPanenItem | null;
}

export function HasilPanenDetailDrawer({
    isOpen,
    onClose,
    item,
}: HasilPanenDetailDrawerProps) {
    if (!item) {
        return null;
    }

    const isDisetujui = item.status === 'disetujui';
    const isDiajukan = item.status === 'diajukan';
    const isDitolak = item.status === 'ditolak';

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title="Rincian Hasil Panen"
            footer={
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="h-8.5 text-xs font-semibold"
                >
                    Tutup
                </Button>
            }
        >
            <div className="flex flex-col gap-4 text-xs">
                {/* 1. Header Ringkasan: Status & Kuantitas */}
                <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                            {isDisetujui && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="size-3" />
                                    Disetujui
                                </span>
                            )}
                            {isDiajukan && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                                    <Clock className="size-3" />
                                    Menunggu Verifikasi
                                </span>
                            )}
                            {isDitolak && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                    <XCircle className="size-3" />
                                    Ditolak
                                </span>
                            )}

                            <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                    item.sumber_pencatatan === 'admin'
                                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                        : 'bg-muted text-muted-foreground'
                                }`}
                            >
                                {item.sumber_pencatatan_label}
                            </span>
                        </div>
                        <span className="text-[11px] font-medium text-muted-foreground">
                            {item.tanggal_laporan}
                        </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-foreground tabular-nums">
                            {item.jumlah_panen.toLocaleString('id-ID')}
                        </span>
                        <span className="text-xs font-bold text-muted-foreground">
                            Kg
                        </span>
                        {item.jumlah_panen >= 1000 && (
                            <span className="ml-1 text-xs text-muted-foreground tabular-nums">
                                ({(item.jumlah_panen / 1000).toFixed(1)} Ton)
                            </span>
                        )}
                    </div>
                </div>

                {/* 2. Foto Dokumentasi Bukti Panen */}
                {item.foto_url && (
                    <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            <ImageIcon className="size-3.5 text-primary" />
                            <span>Foto Dokumentasi Hasil Panen</span>
                        </div>
                        <div className="mt-1 overflow-hidden rounded-lg border border-border/60 bg-muted/30">
                            <img
                                src={item.foto_url}
                                alt="Dokumentasi Panen"
                                className="h-48 w-full object-cover transition-transform hover:scale-105"
                                loading="lazy"
                            />
                        </div>
                    </div>
                )}

                {/* 3. Informasi Komoditas & Siklus Tanam */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <Sprout className="size-3.5 text-primary" />
                        <span>Komoditas & Siklus Tanam</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-1 text-muted-foreground">
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Jenis Produk
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.jenis_produk?.id ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.JENIS_PRODUK}
                                        id={item.jenis_produk.id}
                                        nama={item.jenis_produk.nama_jenis}
                                    >
                                        {item.jenis_produk.nama_jenis}
                                    </EntityLink>
                                ) : (
                                    (item.jenis_produk?.nama_jenis ?? '-')
                                )}
                            </p>
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Kategori
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.jenis_produk?.kategori ?? '-'}
                            </p>
                        </div>
                        {item.penanaman && (
                            <>
                                <div>
                                    <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                        Tanggal Tanam
                                    </span>
                                    <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                                        {item.penanaman.tanggal_tanam}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                        Populasi Tanam
                                    </span>
                                    <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                                        {item.penanaman.populasi.toLocaleString(
                                            'id-ID',
                                        )}{' '}
                                        Tanaman
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* 4. Lokasi Lahan & Petani Mitra */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <MapPin className="size-3.5 text-primary" />
                        <span>Lokasi & Kepemilikan Lahan</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-1 text-muted-foreground">
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Petani Mitra
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.petani ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.PETANI}
                                        id={item.petani.id}
                                        nama={item.petani.nama}
                                    >
                                        {item.petani.nama}
                                    </EntityLink>
                                ) : (
                                    '-'
                                )}
                            </p>
                            {item.petani?.kelompok_tani && (
                                <span className="text-[10px] text-muted-foreground">
                                    {item.petani.kelompok_tani}
                                </span>
                            )}
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Kontak Petani
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                                {item.petani?.kontak ?? '-'}
                            </p>
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Lahan
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.lahan ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.LAHAN}
                                        id={item.lahan.id}
                                        nama={item.lahan.nama_lahan}
                                    >
                                        {item.lahan.nama_lahan}
                                    </EntityLink>
                                ) : (
                                    '-'
                                )}
                            </p>
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Wilayah Binaan
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                Kec. {item.lahan?.kecamatan ?? '-'}
                            </p>
                            <span className="text-[10px] text-muted-foreground">
                                Chapter {item.lahan?.chapter_pasar ?? '-'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 5. Jejak Audit & Verifikasi */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <ShieldCheck className="size-3.5 text-primary" />
                        <span>Riwayat Pencatatan & Verifikasi</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-1 text-muted-foreground">
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Sumber Pencatatan
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.sumber_pencatatan_label}
                            </p>
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Dicatat Oleh
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {item.dicatat_oleh_user?.nama ??
                                    (item.sumber_pencatatan === 'admin'
                                        ? 'Admin'
                                        : 'Petani')}
                            </p>
                        </div>
                        <div>
                            <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                Waktu Input
                            </span>
                            <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                                {item.created_at}
                            </p>
                        </div>
                        {item.verifikator && (
                            <div>
                                <span className="text-[10px] tracking-wider text-muted-foreground/80 uppercase">
                                    Diverifikasi Oleh
                                </span>
                                <p className="mt-0.5 font-semibold text-foreground">
                                    {item.verifikator.nama}
                                </p>
                                {item.verifikator.resolved_at && (
                                    <span className="text-[10px] text-muted-foreground tabular-nums">
                                        {item.verifikator.resolved_at}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* 6. Catatan */}
                {item.catatan && (
                    <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <FileText className="size-3.5 text-muted-foreground" />
                            <span>Catatan</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {item.catatan}
                        </p>
                    </div>
                )}
            </div>
        </SlideOverDrawer>
    );
}
