import { ExternalLink, FileText } from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { Pengajuan } from '@/types/dashboard';

interface PengajuanPanenDetailProps {
    pengajuan: Pengajuan;
}

export function PengajuanPanenDetail({ pengajuan }: PengajuanPanenDetailProps) {
    const laporan = pengajuan.laporan_panen;

    if (!laporan) {
        return null;
    }

    const namaJenis =
        laporan.penanaman?.nama_jenis ||
        laporan.produk?.nama_jenis ||
        'Hasil Panen';

    const namaLahan =
        laporan.lahan?.nama_lahan ||
        laporan.penanaman?.lahan?.nama_lahan ||
        `Lahan ${
            laporan.lahan?.kecamatan?.nama ||
            laporan.penanaman?.lahan?.kecamatan?.nama ||
            'Petani'
        }`;

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4">
            <h4 className="flex items-center gap-2 font-bold text-foreground">
                <FileText className="size-4 text-primary" />
                Rincian Hasil Panen
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                    <span className="text-muted-foreground">Jenis Produk:</span>
                    <p className="mt-0.5 font-semibold text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.JENIS_PRODUK}
                            id={
                                laporan.penanaman?.jenis_id ||
                                laporan.produk?.jenis_id
                            }
                            nama={
                                laporan.penanaman?.nama_jenis ||
                                laporan.produk?.nama_jenis
                            }
                        >
                            {namaJenis}
                        </EntityLink>
                    </p>
                </div>
                <div>
                    <span className="text-muted-foreground">Jumlah Panen:</span>
                    <p className="mt-0.5 text-base font-bold text-primary">
                        {laporan.jumlah_panen.toLocaleString('id-ID')} Kg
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
                            </EntityLink>
                        </p>
                    </div>
                )}
            </div>

            {/* Catatan Laporan Panen */}
            {laporan.catatan && (
                <div className="mt-1 border-t border-border/40 pt-2 text-xs">
                    <span className="font-medium text-muted-foreground">
                        Catatan:
                    </span>
                    <p className="mt-0.5 rounded-lg bg-muted p-2.5 text-xs text-foreground">
                        {laporan.catatan}
                    </p>
                </div>
            )}

            {/* Foto Laporan Panen */}
            {laporan.foto_url && (
                <div className="mt-1 border-t border-border/40 pt-2 text-xs">
                    <span className="mb-1.5 block font-medium text-muted-foreground">
                        Dokumentasi Foto Panen:
                    </span>
                    <a
                        href={laporan.foto_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative block overflow-hidden rounded-xl border border-border/60 bg-muted/40 transition-all hover:border-primary"
                    >
                        <img
                            src={laporan.foto_url}
                            alt="Dokumentasi Panen"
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
