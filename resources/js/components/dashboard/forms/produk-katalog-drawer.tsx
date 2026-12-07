import type { FormDataConvertible } from '@inertiajs/core';
import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus, Save } from 'lucide-react';
import React, { useState } from 'react';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { Button } from '@/components/ui/button';
import ImageUpload from '@/components/ui/image-upload';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { store, update } from '@/routes/katalog';
import type { ProdukKatalog, JenisProduk, Kecamatan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface ProdukKatalogDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    produkKatalog?: ProdukKatalog | null;
    jenisProduks: JenisProduk[];
}

function ProdukKatalogDrawerContent({
    isOpen,
    onClose,
    onBack,
    produkKatalog,
    jenisProduks: propJenisProduk,
}: ProdukKatalogDrawerProps) {
    const page = usePage();
    const sharedMaster =
        (page.props.master as {
            jenisProduks?: JenisProduk[];
            kecamatans?: Kecamatan[];
        }) ?? {};

    const jenisProduks: JenisProduk[] =
        propJenisProduk && propJenisProduk.length > 0
            ? propJenisProduk
            : sharedMaster.jenisProduks || [];
    const kecamatans: Kecamatan[] = sharedMaster.kecamatans || [];

    const isEdit = Boolean(produkKatalog);
    const [jenisProdukId, setJenisProdukId] = useState(
        produkKatalog?.jenis_produk?.id || produkKatalog?.jenis_id || '',
    );
    const [kecamatanId, setKecamatanId] = useState(
        produkKatalog?.kecamatan_id || '',
    );
    const [stok, setStok] = useState<string | number>(
        produkKatalog?.stok !== undefined ? produkKatalog.stok : '',
    );
    const [harga, setHarga] = useState<number>(produkKatalog?.harga ?? 0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const selectedJenis = jenisProduks.find((k) => k.id === jenisProdukId);
    const satuanLabel = selectedJenis?.type === 'bibit_pohon' ? 'batang' : 'kg';

    // State foto
    const [fotoBaru, setFotoBaru] = useState<File | null>(null);
    const [fotoError, setFotoError] = useState<string | undefined>();
    const [isUploadingFoto, setIsUploadingFoto] = useState(false);
    const [isHapusFotoOpen, setIsHapusFotoOpen] = useState(false);
    const [isHapusFoto, setIsHapusFoto] = useState(false);
    const [uploadKey, setUploadKey] = useState(0);

    const handleSimpanFoto = () => {
        if (!fotoBaru || !produkKatalog) {
            return;
        }

        router.post(
            `/katalog/${produkKatalog.id}/foto`,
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
        if (!produkKatalog) {
            return;
        }

        router.delete(`/katalog/${produkKatalog.id}/foto`, {
            preserveScroll: true,
            onStart: () => setIsHapusFoto(true),
            onFinish: () => {
                setIsHapusFoto(false);
                setIsHapusFotoOpen(false);
                setUploadKey((k) => k + 1);
            },
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const stokValue = stok === '' ? 0 : Number(stok);

        const payload: Record<string, FormDataConvertible> = {
            jenis_id: jenisProdukId,
            kecamatan_id: kecamatanId || null,
            stok: stokValue,
            harga: Number(harga),
        };

        if (isEdit && produkKatalog) {
            router.put(update.url(produkKatalog.id), payload, {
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
                onError: (errs) => {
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
            title={isEdit ? 'Ubah Produk Katalog' : 'Tambah Produk Katalog'}
            subtitle="Daftarkan jenis produk dan stok pasokan ke etalase publik"
            showBackButton={true}
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onBack || onClose}
                        disabled={
                            isSubmitting || isUploadingFoto || isHapusFoto
                        }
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
                            isUploadingFoto ||
                            isHapusFoto ||
                            !jenisProdukId ||
                            stok === '' ||
                            Number(stok) < 0 ||
                            Number.isNaN(harga) ||
                            Number(harga) < 0
                        }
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
                {/* 1. Jenis Produk */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Jenis Produk Pangan{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={jenisProdukId}
                        onChange={(val) => setJenisProdukId(val)}
                        options={jenisProduks.map((k) => ({
                            value: k.id,
                            label: `${k.nama_jenis} (${k.kategori_produk?.nama_kategori || 'Hasil Tani'})`,
                        }))}
                        placeholder="Pilih jenis produk..."
                    />
                    {errors.jenis_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.jenis_id}
                        </p>
                    )}
                </div>

                {/* 2. Asal Kecamatan Wilayah */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Kecamatan Asal Pasokan{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <SearchableSelect
                        value={kecamatanId}
                        onChange={(val) => setKecamatanId(val)}
                        options={[
                            { value: '', label: 'Semua / Tingkat Kabupaten' },
                            ...kecamatans.map((kec) => ({
                                value: kec.id,
                                label: kec.nama,
                            })),
                        ]}
                        placeholder="Pilih asal kecamatan wilayah..."
                    />
                    {errors.kecamatan_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.kecamatan_id}
                        </p>
                    )}
                </div>

                {/* 3. Jumlah Stok Kuantitas */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Stok Kuantitas Pasokan (Kg){' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            min="0"
                            value={stok}
                            onChange={(e) => setStok(e.target.value)}
                            placeholder="Contoh: 500"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card pr-12 pl-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                            Kg
                        </span>
                    </div>
                    {errors.stok && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.stok}
                        </p>
                    )}
                </div>

                {/* 4. Harga Satuan (Rp) */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Harga Satuan (Rp){' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                            Rp
                        </span>
                        <input
                            type="number"
                            min="0"
                            value={harga}
                            onChange={(e) =>
                                setHarga(
                                    e.target.value === ''
                                        ? 0
                                        : Math.max(0, Number(e.target.value)),
                                )
                            }
                            placeholder="0"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card pr-3 pl-10 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                    </div>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                        Pratinjau: Rp{' '}
                        {Number(harga || 0).toLocaleString('id-ID')} /{' '}
                        {satuanLabel}
                    </p>
                    {errors.harga && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.harga}
                        </p>
                    )}
                </div>

                {/* 5. Foto Produk Katalog */}
                <div className="flex flex-col gap-1.5 border-t border-border/60 pt-4">
                    <ImageUpload
                        key={uploadKey}
                        label="Foto Produk Katalog"
                        aspectHint="16:10"
                        currentUrl={
                            isEdit ? produkKatalog?.foto_url : undefined
                        }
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
                            title="Hapus Foto Produk Katalog"
                            description="Apakah Anda yakin ingin menghapus foto ini? Foto akan dihapus permanen."
                            isDeleting={isHapusFoto}
                        />
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

export function ProdukKatalogDrawer(props: ProdukKatalogDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <ProdukKatalogDrawerContent
            key={props.produkKatalog?.id || 'tambah-katalog-baru'}
            {...props}
        />
    );
}

export default ProdukKatalogDrawer;
