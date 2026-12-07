import { ExternalLink, Sprout } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { Pengajuan } from '@/types/dashboard';

interface PengajuanTanamDetailProps {
    pengajuan: Pengajuan;
}

export function PengajuanTanamDetail({ pengajuan }: PengajuanTanamDetailProps) {
    const laporan = pengajuan.laporan_tanam;

    if (!laporan) {
        return null;
    }

    const namaJenis = laporan.penanaman?.nama_jenis || 'Tanaman';
    const durasi = laporan.penanaman?.jenis_produk?.durasi_panen_hari;
    const populasi = laporan.penanaman?.populasi;

    const namaLahan =
        laporan.lahan?.nama_lahan ||
        laporan.penanaman?.lahan?.nama_lahan ||
        `Lahan ${
            laporan.lahan?.kecamatan?.nama ||
            laporan.penanaman?.lahan?.kecamatan?.nama ||
            'Petani'
        }`;

    const luasLahan = Number(
        laporan.lahan?.luas_lahan || laporan.penanaman?.lahan?.luas_lahan || 0,
    );

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4">
            <h4 className="flex items-center gap-2 font-bold text-foreground">
                <Sprout className="size-4 text-primary" />
                Rincian Laporan Tanam
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                    <span className="text-muted-foreground">
                        Jenis Tanaman:
                    </span>
                    <p className="mt-0.5 font-semibold text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.JENIS_PRODUK}
                            id={laporan.penanaman?.jenis_id}
                            nama={laporan.penanaman?.nama_jenis}
                        >
                            {namaJenis}
                        </EntityLink>
                    </p>
                    {durasi && (
                        <p className="text-[11px] text-muted-foreground">
                            Durasi Panen: ~{durasi} Hari
                        </p>
                    )}
                </div>
                <div>
                    <span className="text-muted-foreground">
                        Tanggal Laporan Tanam:
                    </span>
                    <p className="mt-0.5 font-semibold text-foreground">
                        {laporan.tanggal_laporan}
                    </p>
                </div>
                {populasi && (
                    <div>
                        <span className="text-muted-foreground">
                            Populasi Tanaman:
                        </span>
                        <p className="mt-0.5 font-semibold text-primary">
                            {populasi.toLocaleString('id-ID')} Batang/Kg
                        </p>
                    </div>
                )}
                {(laporan.lahan || laporan.penanaman?.lahan) && (
                    <div>
                        <span className="text-muted-foreground">
                            Lokasi Lahan:
                        </span>
                        <p className="mt-0.5 font-semibold text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.LAHAN}
                                id={
                                    laporan.lahan?.id ||
                                    laporan.penanaman?.lahan?.id
                                }
                                nama={
                                    laporan.lahan?.nama_lahan ||
                                    laporan.penanaman?.lahan?.nama_lahan
                                }
                            >
                                {namaLahan}
                            </EntityLink>{' '}
                            ({luasLahan.toLocaleString('id-ID')} m²)
                        </p>
                    </div>
                )}
            </div>

            {/* Catatan Petani */}
            {laporan.catatan && (
                <div className="mt-1 border-t border-border/40 pt-2 text-xs">
                    <span className="font-medium text-muted-foreground">
                        Catatan Petani:
                    </span>
                    <p className="mt-0.5 rounded-lg bg-muted p-2.5 text-xs text-foreground">
                        {laporan.catatan}
                    </p>
                </div>
            )}

            {/* Foto Laporan Tanam */}
            {laporan.foto_url && (
                <div className="mt-1 border-t border-border/40 pt-2 text-xs">
                    <span className="mb-1.5 block font-medium text-muted-foreground">
                        Dokumentasi Foto Tanaman:
                    </span>
                    <a
                        href={laporan.foto_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative block overflow-hidden rounded-xl border border-border/60 bg-muted/40 transition-all hover:border-primary"
                    >
                        <img
                            src={laporan.foto_url}
                            alt="Dokumentasi Laporan Tanam"
                            className="max-h-48 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="flex items-center gap-1 rounded-lg bg-card/90 px-3 py-1 text-xs font-semibold text-card-foreground shadow-sm">
                                Lihat Gambar Penuh
                                <ExternalLink className="size-3" />
                            </span>
                        </div>
                    </a>
                </div>
            )}
        </div>
    );
}
