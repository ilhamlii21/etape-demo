import { useForm } from '@inertiajs/react';
import { Loader2, Wheat, Sprout, Check } from 'lucide-react';
import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { APP_ROUTES } from '@/constants/routes';
import type { PetaniCascadeOption } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface HasilPanenManualDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    petanis: PetaniCascadeOption[];
}

export function HasilPanenManualDrawer({
    isOpen,
    onClose,
    petanis = [],
}: HasilPanenManualDrawerProps) {
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors, reset } = useForm<{
        petani_id: string;
        lahan_id: string;
        penanaman_id: string;
        tanggal_laporan: string;
        jumlah_panen: string;
        foto: File | null;
        catatan: string;
    }>({
        petani_id: '',
        lahan_id: '',
        penanaman_id: '',
        tanggal_laporan: today,
        jumlah_panen: '',
        foto: null,
        catatan: '',
    });

    // Cascading selection: Petani -> Lahan -> Penanaman
    const selectedPetani = useMemo(
        () => petanis.find((p) => p.id === data.petani_id),
        [petanis, data.petani_id],
    );

    const availableLahans = useMemo(
        () => selectedPetani?.lahans || [],
        [selectedPetani],
    );

    const selectedLahan = useMemo(
        () => availableLahans.find((l) => l.id === data.lahan_id),
        [availableLahans, data.lahan_id],
    );

    const availablePenanamans = useMemo(
        () => selectedLahan?.penanaman || [],
        [selectedLahan],
    );

    const handlePetaniChange = (newPetaniId: string) => {
        setData((prev) => ({
            ...prev,
            petani_id: newPetaniId,
            lahan_id: '',
            penanaman_id: '',
        }));
    };

    const handleLahanChange = (newLahanId: string) => {
        setData((prev) => ({
            ...prev,
            lahan_id: newLahanId,
            penanaman_id: '',
        }));
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(APP_ROUTES.DASHBOARD_HASIL_PANEN, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        });
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={handleClose}
            title="Catat Hasil Panen Manual"
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClose}
                        disabled={processing}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="form-hasil-panen-manual"
                        size="sm"
                        disabled={processing}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Menyimpan...</span>
                            </>
                        ) : (
                            <>
                                <Check className="size-3.5" />
                                <span>Simpan Hasil Panen</span>
                            </>
                        )}
                    </Button>
                </>
            }
        >
            <form
                id="form-hasil-panen-manual"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 text-xs"
            >
                {/* Notice Info: Langsung Disetujui */}
                <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-foreground">
                    <Wheat className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="text-[11px] leading-relaxed">
                        <span className="font-bold text-primary">
                            Input Manual Admin:
                        </span>{' '}
                        Catatan hasil panen yang diinput oleh admin akan
                        langsung berstatus{' '}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Disetujui
                        </span>{' '}
                        dan tercatat pada riwayat panen petani mitra.
                    </div>
                </div>

                {/* 1. Pilih Petani */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Petani Mitra <span className="text-destructive">*</span>
                    </Label>
                    <SearchableSelect
                        value={data.petani_id}
                        onChange={handlePetaniChange}
                        options={petanis.map((p) => ({
                            value: p.id,
                            label: p.kelompok_tani
                                ? `${p.nama} (${p.kelompok_tani})`
                                : p.nama,
                        }))}
                        placeholder="Pilih petani mitra..."
                    />
                    {errors.petani_id && (
                        <p className="text-[11px] text-destructive">
                            {errors.petani_id}
                        </p>
                    )}
                </div>

                {/* 2. Pilih Lahan (Cascading) */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Lahan Pertanian{' '}
                        <span className="text-destructive">*</span>
                    </Label>
                    <SearchableSelect
                        value={data.lahan_id}
                        onChange={handleLahanChange}
                        disabled={!data.petani_id}
                        options={availableLahans.map((l) => ({
                            value: l.id,
                            label: l.kecamatan
                                ? `${l.nama_lahan} - Kec. ${l.kecamatan}`
                                : l.nama_lahan,
                        }))}
                        placeholder={
                            data.petani_id
                                ? availableLahans.length > 0
                                    ? 'Pilih petak lahan...'
                                    : 'Petani belum memiliki lahan aktif'
                                : 'Pilih petani terlebih dahulu...'
                        }
                    />
                    {errors.lahan_id && (
                        <p className="text-[11px] text-destructive">
                            {errors.lahan_id}
                        </p>
                    )}
                </div>

                {/* 3. Pilih Siklus Penanaman (Cascading) */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Siklus Penanaman{' '}
                        <span className="text-destructive">*</span>
                    </Label>
                    <SearchableSelect
                        value={data.penanaman_id}
                        onChange={(val) => setData('penanaman_id', val)}
                        disabled={!data.lahan_id}
                        options={availablePenanamans.map((p) => ({
                            value: p.id,
                            label: `${p.nama_jenis} (Tanam: ${p.tanggal_tanam})`,
                        }))}
                        placeholder={
                            data.lahan_id
                                ? availablePenanamans.length > 0
                                    ? 'Pilih siklus penanaman...'
                                    : 'Lahan ini belum memiliki siklus tanam aktif'
                                : 'Pilih lahan terlebih dahulu...'
                        }
                    />
                    {errors.penanaman_id && (
                        <p className="text-[11px] text-destructive">
                            {errors.penanaman_id}
                        </p>
                    )}
                </div>

                {/* Detail Siklus Tanam Terpilih Card */}
                {data.penanaman_id && (
                    <div className="rounded-xl border border-border/80 bg-muted/30 p-3 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Sprout className="size-3.5 text-primary" />
                            <span>Informasi Komoditas</span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-muted-foreground">
                            <div>
                                <span className="text-[11px]">Petani:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {selectedPetani?.nama}
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px]">Lahan:</span>
                                <p className="truncate font-semibold text-foreground">
                                    {selectedLahan?.nama_lahan}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. Tanggal Panen */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Tanggal Panen{' '}
                        <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        type="date"
                        max={today}
                        value={data.tanggal_laporan}
                        onChange={(e) =>
                            setData('tanggal_laporan', e.target.value)
                        }
                        className="h-9 text-xs"
                    />
                    {errors.tanggal_laporan && (
                        <p className="text-[11px] text-destructive">
                            {errors.tanggal_laporan}
                        </p>
                    )}
                </div>

                {/* 5. Jumlah Panen (Kg) */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Jumlah Hasil Panen (Kg){' '}
                        <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                        <Input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Contoh: 1500"
                            value={data.jumlah_panen}
                            onChange={(e) =>
                                setData('jumlah_panen', e.target.value)
                            }
                            className="h-9 pr-12 text-xs tabular-nums"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground">
                            Kg
                        </span>
                    </div>
                    {errors.jumlah_panen && (
                        <p className="text-[11px] text-destructive">
                            {errors.jumlah_panen}
                        </p>
                    )}
                </div>

                {/* 6. Upload Foto Bukti Panen */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Foto Bukti Panen (Opsional)
                    </Label>
                    <div className="flex flex-col gap-2">
                        <Input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                setData('foto', file);
                            }}
                            className="h-9 text-xs file:mr-2 file:rounded file:border-0 file:bg-primary/10 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-primary"
                        />
                        <p className="text-[10px] text-muted-foreground">
                            Format JPG, PNG, atau WEBP (Maksimal 2 MB).
                        </p>
                    </div>
                    {errors.foto && (
                        <p className="text-[11px] text-destructive">
                            {errors.foto}
                        </p>
                    )}
                </div>

                {/* 7. Catatan Panen */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                        Catatan Hasil Panen (Opsional)
                    </Label>
                    <textarea
                        rows={3}
                        value={data.catatan}
                        onChange={(e) => setData('catatan', e.target.value)}
                        placeholder="Keterangan mutu hasil panen, kondisi iklim, atau catatan khusus..."
                        className="rounded-lg border border-input bg-transparent p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                    />
                    {errors.catatan && (
                        <p className="text-[11px] text-destructive">
                            {errors.catatan}
                        </p>
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}
