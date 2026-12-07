import { router, usePage } from '@inertiajs/react';
import { Loader2, Info, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatKecamatan } from '@/lib/utils';
import { store, update } from '@/routes/siklus-tanam';
import type { Produk, JenisProduk, Lahan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface SiklusTanamDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    produk?: Produk | null;
    jenisProduks?: JenisProduk[];
    lahans?: Lahan[];
}

function SiklusTanamDrawerContent({
    isOpen,
    onClose,
    onBack,
    produk,
    jenisProduks: propJenis,
    lahans: propLahans,
}: SiklusTanamDrawerProps) {
    const page = usePage();
    const authUser = page.props.auth.user;
    const sharedMaster = page.props.master ?? {};
    const jenisProduks: JenisProduk[] =
        propJenis && propJenis.length > 0
            ? propJenis
            : sharedMaster.jenisProduks || [];
    const lahans = React.useMemo(() => {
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

        if (authUser.role === 'admin_chapter' && authUser.chapter_pasar_id) {
            return list.filter(
                (l) =>
                    l.kecamatan?.chapter_pasar_id === authUser.chapter_pasar_id,
            );
        }

        return list;
    }, [propLahans, sharedMaster.lahans, authUser]);

    const isEdit = !!produk;
    const initialJenisId =
        produk?.jenis_id || (jenisProduks.length > 0 ? jenisProduks[0].id : '');
    const initialNamaJenis =
        produk?.nama_jenis ||
        jenisProduks.find((jp) => jp.id === initialJenisId)?.nama_jenis ||
        '';

    const [jenisId, setJenisId] = useState(initialJenisId);
    const [namaJenis, setNamaJenis] = useState(initialNamaJenis);
    const [lahanId, setLahanId] = useState(
        produk?.lahan_id || lahans[0]?.id || '',
    );
    const [tanggalTanam, setTanggalTanam] = useState(
        produk?.tanggal_tanam || new Date().toISOString().split('T')[0],
    );
    const [populasi, setPopulasi] = useState<string | number>(
        produk?.populasi || 1000,
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleJenisChange = (newJenisId: string) => {
        setJenisId(newJenisId);
        const selectedJP = jenisProduks.find((jp) => jp.id === newJenisId);

        if (selectedJP) {
            setNamaJenis(selectedJP.nama_jenis);
        }

        if (errors.nama_jenis || errors.jenis_id) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next.nama_jenis;
                delete next.jenis_id;

                return next;
            });
        }
    };

    const resolvedNamaJenis =
        namaJenis ||
        jenisProduks.find((jp) => jp.id === jenisId)?.nama_jenis ||
        '';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload = {
            nama_jenis: resolvedNamaJenis,
            jenis_id: jenisId,
            lahan_id: lahanId,
            tanggal_tanam: tanggalTanam,
            populasi: Number(populasi),
        };

        if (isEdit && produk) {
            router.put(update.url(produk.id), payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onClose();
                },
                onError: (errs) => {
                    setIsSubmitting(false);
                    setErrors(errs);
                },
            });
        } else {
            router.post(store.url(), payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onClose();
                },
                onError: (errs) => {
                    setIsSubmitting(false);
                    setErrors(errs);
                },
            });
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Siklus Tanam' : 'Tambah Siklus Tanam'}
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
                        disabled={isSubmitting}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : isEdit ? (
                            <Check className="size-3.5" />
                        ) : (
                            <Plus className="size-3.5" />
                        )}
                        <span>
                            {isEdit
                                ? 'Simpan Perubahan'
                                : 'Simpan Siklus Tanam'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Jenis Produk & Kategori (Paling Atas) */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Jenis Produk & Kategori{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={jenisId}
                        onChange={(val) => handleJenisChange(val)}
                        options={jenisProduks.map((jp) => ({
                            value: jp.id,
                            label: `${jp.nama_jenis} (${jp.kategori_produk?.nama_kategori || 'Sayuran'}) - Panen ~${jp.durasi_panen_hari} Hari`,
                        }))}
                        placeholder="Pilih jenis produk & kategori..."
                    />
                    {errors.jenis_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.jenis_id}
                        </p>
                    )}
                </div>

                {/* Field 2: Nama Tanaman / Jenis (Auto-fill & Read-only) */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-foreground">
                            Nama Tanaman / Jenis{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <span className="text-[10px] font-medium text-muted-foreground">
                            Otomatis dari Jenis Produk
                        </span>
                    </div>
                    <input
                        type="text"
                        value={resolvedNamaJenis}
                        readOnly
                        placeholder="Pilih jenis produk & kategori terlebih dahulu"
                        className="h-9 w-full cursor-not-allowed rounded-lg border border-border/80 bg-muted/50 px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden"
                        tabIndex={-1}
                        required
                    />
                    {errors.nama_jenis && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_jenis}
                        </p>
                    )}
                </div>

                {/* Field 3: Lahan Pertanian */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Lahan Pertanian{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={lahanId}
                        onChange={(val) => setLahanId(val)}
                        options={lahans.map((l) => ({
                            value: l.id,
                            label: `Lahan ${formatKecamatan(l.kecamatan?.nama)} - ${l.user?.nama || 'Petani'} (${Number(l.luas_lahan).toLocaleString('id-ID')} m²)`,
                        }))}
                        placeholder="Pilih lahan pertanian..."
                    />
                    {errors.lahan_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.lahan_id}
                        </p>
                    )}
                </div>

                {/* Grid 2-Kolom: Tanggal Tanam & Populasi */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Tanggal Tanam{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="date"
                            value={tanggalTanam}
                            onChange={(e) => setTanggalTanam(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.tanggal_tanam && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.tanggal_tanam}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Populasi (Batang / Kg){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={populasi}
                            onChange={(e) => setPopulasi(e.target.value)}
                            placeholder="Contoh: 2000"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.populasi && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.populasi}
                            </p>
                        )}
                    </div>
                </div>

                {/* Info Alert Box */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="leading-relaxed">
                        Sistem akan otomatis menghitung estimasi tanggal panen
                        dan progres berdasarkan jenis produk terpilih.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * SiklusTanamDrawer - Form slide-out untuk Tambah / Ubah Siklus Tanam.
 */
export function SiklusTanamDrawer(props: SiklusTanamDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <SiklusTanamDrawerContent
            key={props.produk?.id ?? 'new-penanaman'}
            {...props}
        />
    );
}

export default SiklusTanamDrawer;
