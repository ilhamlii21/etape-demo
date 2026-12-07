import type { FormDataConvertible } from '@inertiajs/core';
import { Loader2, TreeDeciduous, Info, X, Check } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { submitOrQueue, vibrate } from '@/lib/pwa';
import { laporanBibit } from '@/routes/pengajuan';
import type { BibitPohon, Lahan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface LaporanBibitDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    bibitPohons: BibitPohon[];
    lahans?: Lahan[];
    selectedBibitId?: string;
    onSuccess?: () => void;
}

function LaporanBibitDrawerContent({
    isOpen,
    onClose,
    onBack,
    bibitPohons,
    selectedBibitId,
    onSuccess,
}: LaporanBibitDrawerProps) {
    const [bibitId, setBibitId] = useState(
        selectedBibitId || bibitPohons[0]?.id || '',
    );
    const [tanggalLaporan, setTanggalLaporan] = useState(
        new Date().toISOString().split('T')[0],
    );
    const [fotoUrl, setFotoUrl] = useState('');
    const [catatan, setCatatan] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const activeBibit = bibitPohons.find((b) => b.id === bibitId);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, FormDataConvertible> = {
            bibit_id: bibitId,
            tanggal_laporan: tanggalLaporan,
        };

        if (activeBibit?.lahan_id) {
            payload.lahan_id = activeBibit.lahan_id;
        }

        if (fotoUrl.trim()) {
            payload.foto_url = fotoUrl.trim();
        }

        if (catatan.trim()) {
            payload.catatan = catatan.trim();
        }

        submitOrQueue(laporanBibit.url(), payload, {
            label: 'Laporan Bibit',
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
            title="Pengajuan Laporan Bibit"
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
                        disabled={isSubmitting || !bibitId}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Check className="size-3.5" />
                        )}
                        <span>Kirim Laporan Bibit</span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Pilih Bibit Pohon */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Bibit Pohon{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={bibitId}
                        onChange={(val) => setBibitId(val)}
                        options={bibitPohons.map((b) => ({
                            value: b.id,
                            label: `${b.nama_jenis} (${b.tinggi_bibit_cm ?? 0} cm)`,
                            sublabel: b.lahan?.nama_lahan || undefined,
                        }))}
                        placeholder="Pilih bibit pohon..."
                    />
                    {errors.bibit_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.bibit_id}
                        </p>
                    )}
                </div>

                {/* Detail bibit terpilih. Progres bibit memakai satuan cm,
                    bukan persentase panen seperti penanaman. */}
                {activeBibit && (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-foreground">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <TreeDeciduous className="size-3.5 text-primary" />
                            <span>Informasi Bibit Terkait</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                            <div>
                                <span className="text-[11px]">Nama:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activeBibit.nama_jenis}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Umur:</span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activeBibit.umur_bulan ?? 0} Bulan
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Tinggi Bibit:
                                </span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activeBibit.tinggi_bibit_cm ?? 0} cm
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Lahan:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activeBibit.lahan?.nama_lahan ||
                                        `Lahan ${activeBibit.lahan?.kecamatan?.nama || 'Petani'}`}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Field 2: Tanggal Laporan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Tanggal Laporan{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="date"
                        value={tanggalLaporan}
                        onChange={(e) => setTanggalLaporan(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.tanggal_laporan && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.tanggal_laporan}
                        </p>
                    )}
                </div>

                {/* Field 3: Foto Bukti */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        URL Foto / Bukti Bibit{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <input
                        type="url"
                        value={fotoUrl}
                        onChange={(e) => setFotoUrl(e.target.value)}
                        placeholder="https://..."
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                    />
                    {errors.foto_url && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.foto_url}
                        </p>
                    )}
                </div>

                {/* Field 4: Catatan Tambahan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Catatan Tambahan{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <textarea
                        rows={2}
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        placeholder="Kondisi bibit, pertumbuhan, hama, atau kesiapan distribusi..."
                        className="w-full rounded-lg border border-border/80 bg-card p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                    />
                    {errors.catatan && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.catatan}
                        </p>
                    )}
                </div>

                {/* Info Verification Notice */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="leading-relaxed">
                        Laporan bibit akan diverifikasi oleh Admin. Status bibit
                        berubah menjadi disetujui setelah laporan diterima.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

export function LaporanBibitDrawer(props: LaporanBibitDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <LaporanBibitDrawerContent
            key={`${props.selectedBibitId || 'default'}-${props.bibitPohons.length}`}
            {...props}
        />
    );
}

export default LaporanBibitDrawer;
