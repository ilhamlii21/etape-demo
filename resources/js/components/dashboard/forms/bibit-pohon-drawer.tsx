import { router, usePage } from '@inertiajs/react';
import { Loader2, Info, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { TIPE_JENIS_PRODUK } from '@/constants';
import { formatKecamatan } from '@/lib/utils';
import { store, update } from '@/routes/bibit-pohon';
import type { BibitPohon, JenisProduk, Lahan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface BibitPohonDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    bibit?: BibitPohon | null;
    jenisProduks?: JenisProduk[];
    lahans?: Lahan[];
}

function BibitPohonDrawerContent({
    isOpen,
    onClose,
    onBack,
    bibit,
    jenisProduks: propJenis,
    lahans: propLahans,
}: BibitPohonDrawerProps) {
    const page = usePage();
    const authUser = page.props.auth.user;
    const sharedMaster = page.props.master ?? {};
    // Hanya jenis produk bertipe bibit pohon yang sah dipakai baris bibit;
    // jenis tanaman tidak punya metode perbanyakan.
    const jenisProduks: JenisProduk[] = React.useMemo(() => {
        const list: JenisProduk[] =
            propJenis && propJenis.length > 0
                ? propJenis
                : sharedMaster.jenisProduks || [];

        return list.filter((jp) => jp.type === TIPE_JENIS_PRODUK.BIBIT_POHON);
    }, [propJenis, sharedMaster.jenisProduks]);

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

    const isEdit = !!bibit;
    const [namaJenis, setNamaJenis] = useState(bibit?.nama_jenis || '');
    const [jenisId, setJenisId] = useState(
        bibit?.jenis_id || jenisProduks[0]?.id || '',
    );
    const [lahanId, setLahanId] = useState(
        bibit?.lahan_id || lahans[0]?.id || '',
    );
    const [umurBulan, setUmurBulan] = useState<string | number>(
        bibit?.umur_bulan ?? 0,
    );
    const [tinggiBibitCm, setTinggiBibitCm] = useState<string | number>(
        bibit?.tinggi_bibit_cm ?? 0,
    );
    const [stokBibit, setStokBibit] = useState<string | number>(
        bibit?.stok_bibit ?? 0,
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleJenisChange = (newJenisId: string) => {
        setJenisId(newJenisId);
        const selectedJP = jenisProduks.find((jp) => jp.id === newJenisId);

        if (
            selectedJP &&
            (!namaJenis ||
                jenisProduks.some((jp) => jp.nama_jenis === namaJenis))
        ) {
            setNamaJenis(selectedJP.nama_jenis);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload = {
            nama_jenis: namaJenis,
            jenis_id: jenisId,
            lahan_id: lahanId,
            umur_bulan: Number(umurBulan),
            tinggi_bibit_cm: Number(tinggiBibitCm),
            stok_bibit: Number(stokBibit),
        };

        const onSuccess = () => {
            setIsSubmitting(false);
            onClose();
        };
        const onError = (errs: Record<string, string>) => {
            setIsSubmitting(false);
            setErrors(errs);
        };

        if (isEdit && bibit) {
            router.put(update.url(bibit.id), payload, {
                preserveScroll: true,
                onSuccess,
                onError,
            });
        } else {
            router.post(store.url(), payload, {
                preserveScroll: true,
                onSuccess,
                onError,
            });
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Bibit Pohon' : 'Tambah Bibit Pohon'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Bibit Pohon'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Nama Bibit */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Bibit Pohon{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={namaJenis}
                        onChange={(e) => setNamaJenis(e.target.value)}
                        placeholder="Contoh: Bibit Durian Bawor"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama_jenis && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_jenis}
                        </p>
                    )}
                </div>

                {/* Field 2: Jenis Bibit */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Jenis Bibit & Kategori{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={jenisId}
                        onChange={(val) => handleJenisChange(val)}
                        options={jenisProduks.map((jp) => ({
                            value: jp.id,
                            label: `${jp.nama_jenis} (${jp.kategori_produk?.nama_kategori || 'Perkebunan'})`,
                        }))}
                        placeholder="Pilih jenis bibit pohon..."
                    />
                    {errors.jenis_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.jenis_id}
                        </p>
                    )}
                </div>

                {/* Field 3: Lahan */}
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

                {/* Grid 3-Kolom: Umur, Tinggi, Stok */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Umur (Bulan){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={umurBulan}
                            onChange={(e) => setUmurBulan(e.target.value)}
                            placeholder="6"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.umur_bulan && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.umur_bulan}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Tinggi (cm){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={tinggiBibitCm}
                            onChange={(e) => setTinggiBibitCm(e.target.value)}
                            placeholder="45"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.tinggi_bibit_cm && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.tinggi_bibit_cm}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Stok (Batang){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={stokBibit}
                            onChange={(e) => setStokBibit(e.target.value)}
                            placeholder="250"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.stok_bibit && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.stok_bibit}
                            </p>
                        )}
                    </div>
                </div>

                {/* Info Alert Box */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="leading-relaxed">
                        Progres bibit pohon dihitung dari tinggi bibit dalam
                        sentimeter, bukan dari tanggal tanam.
                    </p>
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * BibitPohonDrawer - Form slide-out untuk Tambah / Ubah Bibit Pohon.
 */
export function BibitPohonDrawer(props: BibitPohonDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <BibitPohonDrawerContent
            key={props.bibit?.id ?? 'new-bibit-pohon'}
            {...props}
        />
    );
}

export default BibitPohonDrawer;
