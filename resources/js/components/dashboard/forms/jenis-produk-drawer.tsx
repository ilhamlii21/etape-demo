import type { FormDataConvertible } from '@inertiajs/core';
import { router, usePage } from '@inertiajs/react';
import {
    Loader2,
    X,
    Check,
    Plus,
    Save,
    Sprout,
    TreeDeciduous,
} from 'lucide-react';
import React, { useState } from 'react';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { Button } from '@/components/ui/button';
import ImageUpload from '@/components/ui/image-upload';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
    LABEL_METODE_PERBANYAKAN,
    LABEL_POLA_PANEN,
    METODE_PERBANYAKAN,
    POLA_PANEN,
    TIPE_JENIS_PRODUK,
} from '@/constants';
import type { TipeJenisProduk } from '@/constants';
import { store, update } from '@/routes/jenis-produk';
import type { JenisProduk, KategoriProduk } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface JenisProdukDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    jenisProduk?: JenisProduk | null;
    kategoriProduks?: KategoriProduk[];
}

const OPSI_TIPE: {
    value: TipeJenisProduk;
    label: string;
    icon: React.ElementType;
}[] = [
    {
        value: TIPE_JENIS_PRODUK.TANAMAN,
        label: 'Tanaman',
        icon: Sprout,
    },
    {
        value: TIPE_JENIS_PRODUK.BIBIT_POHON,
        label: 'Bibit Pohon',
        icon: TreeDeciduous,
    },
];

function JenisProdukDrawerContent({
    isOpen,
    onClose,
    onBack,
    jenisProduk,
    kategoriProduks: propKategori,
}: JenisProdukDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const kategoriProduks: KategoriProduk[] =
        propKategori && propKategori.length > 0
            ? propKategori
            : sharedMaster.kategoriProduks || [];

    const isEdit = !!jenisProduk;
    const [namaJenis, setNamaJenis] = useState(jenisProduk?.nama_jenis || '');
    const [kategoriProdukId, setKategoriProdukId] = useState(
        jenisProduk?.kategori_produk_id || kategoriProduks[0]?.id || '',
    );
    // Tipe hanya bisa dipilih saat membuat baru; subclass STI tidak saling konversi.
    const [tipe, setTipe] = useState<TipeJenisProduk>(
        jenisProduk?.type || TIPE_JENIS_PRODUK.TANAMAN,
    );
    const [durasiPanenHari, setDurasiPanenHari] = useState<string | number>(
        jenisProduk?.durasi_panen_hari ?? 60,
    );
    const [polaPanen, setPolaPanen] = useState<string>(
        jenisProduk?.pola_panen || POLA_PANEN.SEKALI_PANEN,
    );
    const [intervalPanenHari, setIntervalPanenHari] = useState<string | number>(
        jenisProduk?.interval_panen_hari ?? '',
    );
    const [jumlahInterval, setJumlahInterval] = useState<string | number>(
        jenisProduk?.jumlah_interval ?? '',
    );
    const [metodePerbanyakan, setMetodePerbanyakan] = useState<string>(
        jenisProduk?.metode_perbanyakan || METODE_PERBANYAKAN.BIBIT,
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // --- State foto ---
    const [fotoBaru, setFotoBaru] = useState<File | null>(null);
    const [fotoError, setFotoError] = useState<string | undefined>();
    const [isUploadingFoto, setIsUploadingFoto] = useState(false);
    const [isHapusFotoOpen, setIsHapusFotoOpen] = useState(false);
    const [isHapusFoto, setIsHapusFoto] = useState(false);
    const [uploadKey, setUploadKey] = useState(0);

    const handleSimpanFoto = () => {
        if (!fotoBaru || !jenisProduk) {
            return;
        }

        router.post(
            `/jenis-produk/${jenisProduk.id}/foto`,
            { foto: fotoBaru },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setIsUploadingFoto(true),
                onFinish: () => setIsUploadingFoto(false),
                onError: (errs) => setFotoError(errs.foto),
                onSuccess: () => {
                    setFotoBaru(null);
                    setFotoError(undefined);
                    setUploadKey((k) => k + 1);
                },
            },
        );
    };

    const handleHapusFoto = () => {
        if (!jenisProduk) {
            return;
        }

        router.delete(`/jenis-produk/${jenisProduk.id}/foto`, {
            preserveScroll: true,
            onStart: () => setIsHapusFoto(true),
            onFinish: () => {
                setIsHapusFoto(false);
                setIsHapusFotoOpen(false);
                setUploadKey((k) => k + 1);
            },
        });
    };

    const isTanaman = tipe === TIPE_JENIS_PRODUK.TANAMAN;
    const isPanenBerulang =
        isTanaman && polaPanen === POLA_PANEN.PANEN_BERULANG;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        // Hanya kirim field milik tipe terpilih — backend memakai prohibited_if
        // untuk field lintas tipe, sehingga payload campuran akan ditolak.
        const payload: Record<string, FormDataConvertible> = {
            nama_jenis: namaJenis,
            kategori_produk_id: kategoriProdukId,
        };

        if (isTanaman) {
            payload.durasi_panen_hari = Number(durasiPanenHari);
            payload.pola_panen = polaPanen;

            if (isPanenBerulang) {
                payload.interval_panen_hari = Number(intervalPanenHari);
                payload.jumlah_interval = Number(jumlahInterval);
            }
        } else {
            payload.metode_perbanyakan = metodePerbanyakan;
        }

        if (!isEdit) {
            payload.type = tipe;
        }

        if (isEdit && jenisProduk) {
            router.put(update.url(jenisProduk.id), payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onClose();
                },
                onError: (errs: Record<string, string>) => {
                    setIsSubmitting(false);
                    setErrors(errs);
                },
            });
        } else {
            // Sertakan foto jika ada di mode tambah
            if (fotoBaru) {
                payload.foto = fotoBaru;
            }

            router.post(store.url(), payload, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onClose();
                },
                onError: (errs: Record<string, string>) => {
                    setIsSubmitting(false);
                    setErrors(errs);

                    if (errs.foto) {
                        setFotoError(errs.foto);
                    }
                },
            });
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Jenis Produk' : 'Tambah Jenis Produk'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan ke Katalog'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Field 1: Tipe Jenis Produk (STI) */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Tipe Jenis Produk{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    {isEdit ? (
                        <div className="flex h-9 w-full items-center rounded-lg border border-border/60 bg-muted/40 px-3 text-xs font-medium text-muted-foreground">
                            {OPSI_TIPE.find((o) => o.value === tipe)?.label}
                        </div>
                    ) : (
                        <div className="flex h-9 items-center gap-1 rounded-lg border border-border/80 bg-muted/40 p-0.5">
                            {OPSI_TIPE.map((opsi) => {
                                const Icon = opsi.icon;
                                const aktif = tipe === opsi.value;

                                return (
                                    <button
                                        key={opsi.value}
                                        type="button"
                                        onClick={() => setTipe(opsi.value)}
                                        aria-pressed={aktif}
                                        className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors ${
                                            aktif
                                                ? 'bg-card text-primary shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        <Icon className="size-3.5" />
                                        <span>{opsi.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                    {isEdit && (
                        <p className="text-xs text-muted-foreground">
                            Tipe jenis produk tidak dapat diubah setelah dibuat.
                        </p>
                    )}
                </div>

                {/* Field 2: Nama Jenis Produk */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Jenis Produk{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={namaJenis}
                        onChange={(e) => setNamaJenis(e.target.value)}
                        placeholder="Contoh: Cabai Rawit Merah"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama_jenis && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_jenis}
                        </p>
                    )}
                </div>

                {/* Field 3: Kategori */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Kategori Produk{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={kategoriProdukId}
                        onChange={(val) => setKategoriProdukId(val)}
                        options={kategoriProduks.map((k) => ({
                            value: k.id,
                            label: k.nama_kategori,
                            sublabel: k.sub_bidang?.nama_sub_bidang,
                        }))}
                        placeholder="Pilih kategori..."
                    />
                    {errors.kategori_produk_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.kategori_produk_id}
                        </p>
                    )}
                </div>

                {/* Field kondisional: Tanaman → durasi + pola panen */}
                {isTanaman && (
                    <>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-foreground">
                                    Durasi Panen (Hari){' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="1"
                                        value={durasiPanenHari}
                                        onChange={(e) =>
                                            setDurasiPanenHari(e.target.value)
                                        }
                                        placeholder="Contoh: 75"
                                        className="h-9 w-full rounded-lg border border-border/80 bg-card pr-12 pl-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                        required
                                    />
                                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                                        Hari
                                    </span>
                                </div>
                                {errors.durasi_panen_hari && (
                                    <p className="text-xs text-status-danger-foreground">
                                        {errors.durasi_panen_hari}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-foreground">
                                    Pola Panen{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </label>
                                <SearchableSelect
                                    value={polaPanen}
                                    onChange={(val) => setPolaPanen(val)}
                                    options={Object.values(POLA_PANEN).map(
                                        (value) => ({
                                            value,
                                            label: LABEL_POLA_PANEN[value],
                                        }),
                                    )}
                                    clearable={false}
                                    placeholder="Pilih pola panen..."
                                />
                                {errors.pola_panen && (
                                    <p className="text-xs text-status-danger-foreground">
                                        {errors.pola_panen}
                                    </p>
                                )}
                            </div>
                        </div>

                        {isPanenBerulang && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">
                                        Interval Panen (Hari){' '}
                                        <span className="text-status-danger-foreground">
                                            *
                                        </span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="1"
                                            value={intervalPanenHari}
                                            onChange={(e) =>
                                                setIntervalPanenHari(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: 7"
                                            className="h-9 w-full rounded-lg border border-border/80 bg-card pr-12 pl-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                            required
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                                            Hari
                                        </span>
                                    </div>
                                    {errors.interval_panen_hari && (
                                        <p className="text-xs text-status-danger-foreground">
                                            {errors.interval_panen_hari}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">
                                        Jumlah Interval{' '}
                                        <span className="text-status-danger-foreground">
                                            *
                                        </span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="1"
                                            value={jumlahInterval}
                                            onChange={(e) =>
                                                setJumlahInterval(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: 12"
                                            className="h-9 w-full rounded-lg border border-border/80 bg-card pr-16 pl-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                            required
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                                            Kali
                                        </span>
                                    </div>
                                    {errors.jumlah_interval && (
                                        <p className="text-xs text-status-danger-foreground">
                                            {errors.jumlah_interval}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Field kondisional: Bibit Pohon → metode perbanyakan */}
                {!isTanaman && (
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Metode Perbanyakan{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <SearchableSelect
                            value={metodePerbanyakan}
                            onChange={(val) => setMetodePerbanyakan(val)}
                            options={Object.values(METODE_PERBANYAKAN).map(
                                (value) => ({
                                    value,
                                    label: LABEL_METODE_PERBANYAKAN[value],
                                }),
                            )}
                            clearable={false}
                            placeholder="Pilih metode perbanyakan..."
                        />
                        {errors.metode_perbanyakan && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.metode_perbanyakan}
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            Bibit pohon tidak memakai durasi panen; progres
                            diukur dari tinggi bibit.
                        </p>
                    </div>
                )}

                {/* Foto */}
                <div className="flex flex-col gap-1.5 border-t border-border/60 pt-4">
                    <ImageUpload
                        key={uploadKey}
                        label="Foto Jenis Produk"
                        aspectHint="1:1"
                        currentUrl={isEdit ? jenisProduk?.foto_url : undefined}
                        onChange={(file) => {
                            setFotoBaru(file);
                            setFotoError(undefined);
                        }}
                        onDeleteCurrentUrl={
                            isEdit ? () => setIsHapusFotoOpen(true) : undefined
                        }
                        disabled={isUploadingFoto || isHapusFoto}
                        error={fotoError}
                    />
                    {isEdit && fotoBaru && (
                        <div className="flex items-center justify-end gap-3">
                            <p className="text-xs text-muted-foreground">
                                Foto belum disimpan.
                            </p>
                            <Button
                                type="button"
                                size="sm"
                                onClick={handleSimpanFoto}
                                disabled={isUploadingFoto}
                                className="h-8 gap-1.5 text-xs font-semibold"
                            >
                                {isUploadingFoto ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <Save className="size-3.5" />
                                )}
                                <span>Simpan Foto</span>
                            </Button>
                        </div>
                    )}
                    {!isEdit && fotoBaru && (
                        <p className="text-xs text-muted-foreground">
                            Foto akan diunggah saat data disimpan.
                        </p>
                    )}
                    {isEdit && (
                        <DeleteConfirmationModal
                            isOpen={isHapusFotoOpen}
                            onClose={() => {
                                setIsHapusFotoOpen(false);
                                setUploadKey((k) => k + 1);
                            }}
                            onConfirm={handleHapusFoto}
                            title="Hapus Foto Jenis Produk"
                            description="Apakah Anda yakin ingin menghapus foto ini? Foto akan dihapus permanen."
                            isDeleting={isHapusFoto}
                        />
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * JenisProdukDrawer - Form slide-out untuk Tambah / Ubah Jenis Produk.
 */
export function JenisProdukDrawer(props: JenisProdukDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <JenisProdukDrawerContent
            key={props.jenisProduk?.id ?? 'new-jenis'}
            {...props}
        />
    );
}

export default JenisProdukDrawer;
