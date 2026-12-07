import type { FormDataConvertible } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import { Loader2, Sprout, Info, X, Check } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { submitOrQueue, vibrate } from '@/lib/pwa';
import { laporanTanam } from '@/routes/pengajuan';
import type { Penanaman, Lahan, JenisProduk } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface LaporanTanamDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    penanamans?: Penanaman[];
    jenisProduks?: JenisProduk[];
    lahans?: Lahan[];
    selectedPenanamanId?: string;
    selectedJenisId?: string;
    onSuccess?: () => void;
}

function LaporanTanamDrawerContent({
    isOpen,
    onClose,
    onBack,
    penanamans = [],
    jenisProduks: propJenis,
    lahans: propLahans,
    selectedPenanamanId,
    selectedJenisId,
    onSuccess,
}: LaporanTanamDrawerProps) {
    const page = usePage();
    const sharedMaster =
        (page.props.master as {
            jenisProduks?: JenisProduk[];
            lahans?: Lahan[];
        }) ?? {};
    const authUser = page.props.auth?.user;

    const jenisProduks: JenisProduk[] =
        propJenis && propJenis.length > 0
            ? propJenis
            : sharedMaster.jenisProduks || [];

    const lahans = useMemo(() => {
        const list: Lahan[] =
            propLahans && propLahans.length > 0
                ? propLahans
                : sharedMaster.lahans || [];

        if (!authUser) {
            return list;
        }

        if (authUser.role === 'petani') {
            return list.filter((l) => l.user_id === authUser.id);
        }

        return list;
    }, [propLahans, sharedMaster.lahans, authUser]);

    const initialPenanaman = selectedPenanamanId
        ? penanamans.find((p) => p.id === selectedPenanamanId)
        : undefined;

    const initialJenisId =
        initialPenanaman?.jenis_id ||
        selectedJenisId ||
        jenisProduks[0]?.id ||
        '';

    const initialLahanId = initialPenanaman?.lahan_id || lahans[0]?.id || '';

    const [jenisId, setJenisId] = useState(initialJenisId);
    const [lahanId, setLahanId] = useState(initialLahanId);
    const [populasi, setPopulasi] = useState<number | string>(
        initialPenanaman?.populasi || 1000,
    );
    const [tanggalLaporan, setTanggalLaporan] = useState(
        new Date().toISOString().split('T')[0],
    );
    const [fotoUrl, setFotoUrl] = useState('');
    const [catatan, setCatatan] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const activeJenis = jenisProduks.find((jp) => jp.id === jenisId);
    const activeLahan = lahans.find((l) => l.id === lahanId);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, FormDataConvertible> = {
            tanggal_laporan: tanggalLaporan,
            populasi: Number(populasi) || 1000,
        };

        if (selectedPenanamanId) {
            payload.penanaman_id = selectedPenanamanId;
        } else {
            payload.jenis_id = jenisId;
            payload.lahan_id = lahanId;
        }

        if (fotoUrl.trim()) {
            payload.foto_url = fotoUrl.trim();
        }

        if (catatan.trim()) {
            payload.catatan = catatan.trim();
        }

        submitOrQueue(laporanTanam.url(), payload, {
            label: 'Laporan Tanam',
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
            title="Pengajuan Laporan Tanam"
            subtitle="Kirimkan dokumentasi awal penanaman jenis produk untuk diverifikasi admin"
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
                        disabled={
                            isSubmitting ||
                            (!selectedPenanamanId && (!jenisId || !lahanId)) ||
                            !tanggalLaporan
                        }
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Check className="size-3.5" />
                        )}
                        <span>Kirim Laporan Tanam</span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* 1. Pemilihan Jenis Produk Tanam */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Jenis Produk Tanaman Pangan{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={jenisId}
                        onChange={(val) => setJenisId(val)}
                        options={jenisProduks.map((jp) => ({
                            value: jp.id,
                            label: `${jp.nama_jenis} (${jp.kategori_produk?.nama_kategori || 'Sayuran'}) - Panen ~${jp.durasi_panen_hari} Hari`,
                        }))}
                        placeholder="Pilih jenis produk tanaman..."
                    />
                    {errors.jenis_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.jenis_id}
                        </p>
                    )}
                </div>

                {/* 2. Petak Lahan Pertanian */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Petak Lahan Pertanian{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={lahanId}
                        onChange={(val) => setLahanId(val)}
                        options={lahans.map((l) => ({
                            value: l.id,
                            label:
                                l.nama_lahan ||
                                `Lahan ${l.kecamatan?.nama || 'Petani'} (${l.luas_lahan} m²)`,
                        }))}
                        placeholder="Pilih petak lahan garapan..."
                    />
                    {errors.lahan_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.lahan_id}
                        </p>
                    )}
                </div>

                {/* 3. Estimasi Populasi Bibit / Tanaman */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Populasi Tanaman (Batang / Benih){' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            min="1"
                            value={populasi}
                            onChange={(e) => setPopulasi(e.target.value)}
                            placeholder="1000"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card pr-16 pl-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                            Batang
                        </span>
                    </div>
                    {errors.populasi && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.populasi}
                        </p>
                    )}
                </div>

                {/* Kartu Ringkasan Informasi Terpilih */}
                {activeJenis && (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-foreground">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Sprout className="size-3.5 text-primary" />
                            <span>Karakteristik Jenis Produk</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                            <div>
                                <span className="text-[11px]">Jenis:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activeJenis.nama_jenis}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Kategori:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {activeJenis.kategori_produk
                                        ?.nama_kategori || 'Sayuran'}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Standar Siklus:
                                </span>
                                <p className="truncate font-semibold text-primary tabular-nums">
                                    ~{activeJenis.durasi_panen_hari} Hari
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">
                                    Lokasi Lahan:
                                </span>
                                <p className="truncate font-semibold text-foreground">
                                    {activeLahan?.nama_lahan ||
                                        activeLahan?.kecamatan?.nama ||
                                        'Terpilih'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. Tanggal Laporan Tanam */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Tanggal Penanaman / Pembenihan{' '}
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

                {/* 5. Foto Dokumentasi URL */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        URL Foto Dokumentasi Pembenihan{' '}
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

                {/* 6. Catatan Fase Tanam */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Catatan Kondisi Lahan & Bibit{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <textarea
                        rows={2}
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        placeholder="Persiapan bedengan, pemilihan benih, sistem pemupukan awal..."
                        className="w-full rounded-lg border border-border/80 bg-card p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                    />
                    {errors.catatan && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.catatan}
                        </p>
                    )}
                </div>

                {/* Informasi Edukasi */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="leading-relaxed">
                        Laporan tanam berguna untuk pemantauan awal masa tanam
                        oleh dinas dan admin chapter pasar. Data otomatis
                        menghitung estimasi jadwal panen.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

export function LaporanTanamDrawer(props: LaporanTanamDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <LaporanTanamDrawerContent
            key={`${props.selectedPenanamanId || props.selectedJenisId || 'baru'}-${props.jenisProduks?.length ?? 0}-${props.lahans?.length ?? 0}`}
            {...props}
        />
    );
}

export default LaporanTanamDrawer;
