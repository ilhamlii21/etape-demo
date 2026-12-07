import { ExternalLink, TreeDeciduous } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { Pengajuan } from '@/types/dashboard';

interface PengajuanBibitDetailProps {
    pengajuan: Pengajuan;
}

export function PengajuanBibitDetail({ pengajuan }: PengajuanBibitDetailProps) {
    const laporan = pengajuan.laporan_bibit;

    if (!laporan) {
        return null;
    }

    const bibit = laporan.bibit_pohon;
    const namaJenis = bibit?.nama_jenis || 'Bibit Pohon';
    const tinggi = bibit?.tinggi_bibit_cm ?? 0;
    const umur = bibit?.umur_bulan ?? 0;
    const stok = (bibit?.stok_bibit ?? 0).toLocaleString('id-ID');

    const namaLahan =
        laporan.lahan?.nama_lahan ||
        `Lahan ${laporan.lahan?.kecamatan?.nama || 'Petani'}`;

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4">
            <h4 className="flex items-center gap-2 font-bold text-foreground">
                <TreeDeciduous className="size-4 text-primary" />
                Rincian Laporan Bibit
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                    <span className="text-muted-foreground">Bibit Pohon:</span>
                    <p className="mt-0.5 font-semibold text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.BIBIT_POHON}
                            id={bibit?.id}
                            nama={bibit?.nama_jenis}
                        >
                            {namaJenis}
                        </EntityLink>
                    </p>
                </div>
                <div>
                    <span className="text-muted-foreground">Tinggi Bibit:</span>
                    <p className="mt-0.5 text-base font-bold text-primary tabular-nums">
                        {tinggi} cm
                    </p>
                </div>
                <div>
                    <span className="text-muted-foreground">Umur Bibit:</span>
                    <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                        {umur} Bulan
                    </p>
                </div>
                <div>
                    <span className="text-muted-foreground">Stok Bibit:</span>
                    <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                        {stok} Batang
                    </p>
                </div>
                {laporan.tanggal_laporan && (
                    <div>
                        <span className="text-muted-foreground">
                            Tanggal Laporan:
                        </span>
                        <p className="mt-0.5 font-semibold text-foreground">
                            {laporan.tanggal_laporan}
                        </p>
                    </div>
                )}
                {laporan.lahan && (
                    <div>
                        <span className="text-muted-foreground">
                            Lokasi Lahan:
                        </span>
                        <p className="mt-0.5 font-semibold text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.LAHAN}
                                id={laporan.lahan?.id}
                                nama={laporan.lahan?.nama_lahan}
                            >
                                {namaLahan}
                            </EntityLink>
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

            {/* Foto Laporan Bibit */}
            {laporan.foto_url && (
                <div className="mt-1 border-t border-border/40 pt-2 text-xs">
                    <span className="mb-1.5 block font-medium text-muted-foreground">
                        Dokumentasi Foto Bibit:
                    </span>
                    <a
                        href={laporan.foto_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative block overflow-hidden rounded-xl border border-border/60 bg-muted/40 transition-all hover:border-primary"
                    >
                        <img
                            src={laporan.foto_url}
                            alt="Dokumentasi Laporan Bibit"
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
