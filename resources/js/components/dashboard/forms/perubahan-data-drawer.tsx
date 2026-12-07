import type { FormDataConvertible } from '@inertiajs/core';
import {
    Loader2,
    Sprout,
    Info,
    Edit3,
    ArrowRight,
    X,
    Check,
} from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { submitOrQueue, vibrate } from '@/lib/pwa';
import { perubahanData } from '@/routes/pengajuan';
import type { Penanaman, JenisProduk } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface PerubahanDataDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    penanamans: Penanaman[];
    jenisProduks: JenisProduk[];
    selectedPenanamanId?: string;
    onSuccess?: () => void;
}

function PerubahanDataDrawerContent({
    isOpen,
    onClose,
    onBack,
    penanamans,
    jenisProduks,
    selectedPenanamanId,
    onSuccess,
}: PerubahanDataDrawerProps) {
    const [penanamanId, setPenanamanId] = useState(
        selectedPenanamanId || penanamans[0]?.id || '',
    );
    const activePenanaman = penanamans.find((p) => p.id === penanamanId);

    const [namaJenis, setNamaJenis] = useState(
        activePenanaman?.nama_jenis || '',
    );
    const [jenisId, setJenisId] = useState(
        activePenanaman?.jenis_id ||
            activePenanaman?.jenis_produk?.id ||
            jenisProduks[0]?.id ||
            '',
    );
    const [tanggalTanam, setTanggalTanam] = useState(
        activePenanaman?.tanggal_tanam || '',
    );
    const [populasi, setPopulasi] = useState<string | number>(
        activePenanaman?.populasi || '',
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSelectPenanaman = (id: string) => {
        setPenanamanId(id);
        const p = penanamans.find((item) => item.id === id);

        if (p) {
            setNamaJenis(p.nama_jenis || '');
            setJenisId(
                p.jenis_id || p.jenis_produk?.id || jenisProduks[0]?.id || '',
            );
            setTanggalTanam(p.tanggal_tanam || '');
            setPopulasi(p.populasi || '');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const dataBaru: Record<string, FormDataConvertible> = {};

        if (namaJenis && namaJenis !== activePenanaman?.nama_jenis) {
            dataBaru.nama_jenis = namaJenis;
        }

        if (
            jenisId &&
            jenisId !==
                (activePenanaman?.jenis_id || activePenanaman?.jenis_produk?.id)
        ) {
            dataBaru.jenis_id = jenisId;
        }

        if (tanggalTanam && tanggalTanam !== activePenanaman?.tanggal_tanam) {
            dataBaru.tanggal_tanam = tanggalTanam;
        }

        if (populasi && Number(populasi) !== activePenanaman?.populasi) {
            dataBaru.populasi = Number(populasi);
        }

        // Jika tidak ada perubahan spesifik tetapi form disubmit, sertakan field yang diisi
        if (Object.keys(dataBaru).length === 0) {
            if (namaJenis) {
                dataBaru.nama_jenis = namaJenis;
            }

            if (jenisId) {
                dataBaru.jenis_id = jenisId;
            }

            if (tanggalTanam) {
                dataBaru.tanggal_tanam = tanggalTanam;
            }

            if (populasi) {
                dataBaru.populasi = Number(populasi);
            }
        }

        const payload = {
            penanaman_id: penanamanId,
            data_baru: dataBaru,
        };

        submitOrQueue(perubahanData.url(), payload, {
            label: 'Perubahan Data',
            onSuccess: () => {
                setIsSubmitting(false);
                vibrate();

                if (onSuccess) {
                    onSuccess();
                }

                onClose();
            },
            onError: (errs) => {
                setIsSubmitting(false);
                setErrors(errs);
            },
        });
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title="Pengajuan Perubahan Data"
            showBackButton={true}
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onBack || onClose}
                        disabled={isSubmitting}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <X className="size-3.5" />
                        <span>Batal</span>
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isSubmitting || !penanamanId}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Check className="size-3.5" />
                        )}
                        <span>Kirim Permohonan</span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Pilih Penanaman yang Mau Diubah */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Penanaman yang Ingin Diubah{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={penanamanId}
                        onChange={(val) => handleSelectPenanaman(val)}
                        options={penanamans.map((p) => ({
                            value: p.id,
                            label: `${p.nama_jenis} (Tanam: ${p.tanggal_tanam} - Pop: ${p.populasi})`,
                        }))}
                        placeholder="Pilih penanaman..."
                    />
                    {errors.penanaman_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.penanaman_id}
                        </p>
                    )}
                </div>

                {/* Card Referensi Data Lama (Read-Only) */}
                {activePenanaman && (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-foreground">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Sprout className="size-3.5 text-primary" />
                            <span>Data Saat Ini (Data Lama)</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                            <div>
                                <span className="text-[11px]">
                                    Nama Tanaman / Jenis:
                                </span>
                                <p className="truncate font-semibold text-foreground">
                                    {activePenanaman.nama_jenis}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Jenis Produk:
                                </span>
                                <p className="truncate font-semibold text-foreground">
                                    {activePenanaman.jenis_produk?.nama_jenis ||
                                        '-'}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Tanggal Tanam:
                                </span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activePenanaman.tanggal_tanam}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Populasi:</span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activePenanaman.populasi.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-1.5 border-t border-border/80 pt-3 text-xs font-bold text-foreground">
                    <Edit3 className="size-3.5 text-primary" />
                    <span>Data Baru yang Diajukan</span>
                    <ArrowRight className="size-3 text-primary" />
                </div>

                {/* Field 2: Nama Jenis Baru */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Tanaman / Jenis Baru
                    </label>
                    <input
                        type="text"
                        value={namaJenis}
                        onChange={(e) => setNamaJenis(e.target.value)}
                        placeholder="Contoh: Cabai Merah Keriting Unggul"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                    />
                    {errors['data_baru.nama_jenis'] && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors['data_baru.nama_jenis']}
                        </p>
                    )}
                </div>

                {/* Field 3: Pilih Jenis Produk */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Jenis Produk
                    </label>
                    <SearchableSelect
                        value={jenisId}
                        onChange={(val) => setJenisId(val)}
                        options={jenisProduks.map((jp) => ({
                            value: jp.id,
                            label: `${jp.nama_jenis} (${jp.kategori_produk?.nama_kategori || 'Sayuran'}) - Panen ~${jp.durasi_panen_hari} Hari`,
                        }))}
                        placeholder="Pilih jenis produk..."
                    />
                    {errors['data_baru.jenis_id'] && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors['data_baru.jenis_id']}
                        </p>
                    )}
                </div>

                {/* Grid 2-Kolom: Tanggal Tanam & Populasi Baru */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Koreksi Tanggal Tanam
                        </label>
                        <input
                            type="date"
                            value={tanggalTanam}
                            onChange={(e) => setTanggalTanam(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        />
                        {errors['data_baru.tanggal_tanam'] && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors['data_baru.tanggal_tanam']}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Koreksi Populasi
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={populasi}
                            onChange={(e) => setPopulasi(e.target.value)}
                            placeholder="Contoh: 1500"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        />
                        {errors['data_baru.populasi'] && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors['data_baru.populasi']}
                            </p>
                        )}
                    </div>
                </div>

                {/* Info Note */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="leading-relaxed">
                        Data penanaman pada sistem akan otomatis diperbarui
                        setelah permohonan disetujui admin verifikator.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

export function PerubahanDataDrawer(props: PerubahanDataDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <PerubahanDataDrawerContent
            key={`${props.selectedPenanamanId || 'default'}-${props.penanamans.length}`}
            {...props}
        />
    );
}

export default PerubahanDataDrawer;
