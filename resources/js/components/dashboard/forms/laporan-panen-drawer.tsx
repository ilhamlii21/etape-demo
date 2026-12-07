import type { FormDataConvertible } from '@inertiajs/core';
import { Loader2, Sprout, Info, X, Check } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { submitOrQueue, vibrate } from '@/lib/pwa';
import { laporanPanen } from '@/routes/pengajuan';
import type { Penanaman, Lahan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface LaporanPanenDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    penanamans: Penanaman[];
    lahans?: Lahan[];
    selectedPenanamanId?: string;
    onSuccess?: () => void;
}

function LaporanPanenDrawerContent({
    isOpen,
    onClose,
    onBack,
    penanamans,
    selectedPenanamanId,
    onSuccess,
}: LaporanPanenDrawerProps) {
    const [penanamanId, setPenanamanId] = useState(
        selectedPenanamanId || penanamans[0]?.id || '',
    );
    const [tanggalLaporan, setTanggalLaporan] = useState(
        new Date().toISOString().split('T')[0],
    );
    const [jumlahPanen, setJumlahPanen] = useState<string | number>('');
    const [fotoUrl, setFotoUrl] = useState('');
    const [catatan, setCatatan] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const activePenanaman = penanamans.find((p) => p.id === penanamanId);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, FormDataConvertible> = {
            penanaman_id: penanamanId,
            tanggal_laporan: tanggalLaporan,
            jumlah_panen: Number(jumlahPanen),
        };

        if (activePenanaman?.lahan_id) {
            payload.lahan_id = activePenanaman.lahan_id;
        }

        if (fotoUrl.trim()) {
            payload.foto_url = fotoUrl.trim();
        }

        if (catatan.trim()) {
            payload.catatan = catatan.trim();
        }

        submitOrQueue(laporanPanen.url(), payload, {
            label: 'Laporan Panen',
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
            title="Pengajuan Laporan Panen"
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
                        disabled={isSubmitting || !penanamanId || !jumlahPanen}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Check className="size-3.5" />
                        )}
                        <span>Kirim Laporan Panen</span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Pilih Penanaman */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Siklus Penanaman{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={penanamanId}
                        onChange={(val) => setPenanamanId(val)}
                        options={penanamans.map((p) => ({
                            value: p.id,
                            label: `${p.nama_jenis} (Tanam: ${p.tanggal_tanam} - Pop: ${p.populasi})`,
                        }))}
                        placeholder="Pilih siklus penanaman..."
                    />
                    {errors.penanaman_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.penanaman_id}
                        </p>
                    )}
                </div>

                {/* Detail Penanaman Terpilih Info Card */}
                {activePenanaman && (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-foreground">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Sprout className="size-3.5 text-primary" />
                            <span>Informasi Jenis Produk Terkait</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                            <div>
                                <span className="text-[11px]">Nama:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activePenanaman.nama_jenis}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Mulai Tanam:
                                </span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activePenanaman.tanggal_tanam}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Populasi Awal:
                                </span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {activePenanaman.populasi.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Lahan:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activePenanaman.lahan?.nama_lahan ||
                                        `Lahan ${activePenanaman.lahan?.kecamatan?.nama || 'Petani'}`}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Grid 2-Kolom: Tanggal & Jumlah Panen */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Tanggal Realisasi Panen{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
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

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Total Hasil Panen (Kg){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={jumlahPanen}
                                onChange={(e) => setJumlahPanen(e.target.value)}
                                placeholder="Contoh: 1500"
                                className="h-9 w-full rounded-lg border border-border/80 bg-card pr-10 pl-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                required
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                                Kg
                            </span>
                        </div>
                        {errors.jumlah_panen && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.jumlah_panen}
                            </p>
                        )}
                    </div>
                </div>

                {/* Field 4: Foto Bukti Hasil Panen URL */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        URL Foto / Bukti Panen{' '}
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

                {/* Field 5: Catatan Tambahan */}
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
                        placeholder="Kondisi cuaca, kualitas hasil panen, grade panen..."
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
                        Laporan panen akan diverifikasi oleh Admin. Data final
                        dicatat setelah status disetujui.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

export function LaporanPanenDrawer(props: LaporanPanenDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <LaporanPanenDrawerContent
            key={`${props.selectedPenanamanId || 'default'}-${props.penanamans.length}`}
            {...props}
        />
    );
}

export default LaporanPanenDrawer;
