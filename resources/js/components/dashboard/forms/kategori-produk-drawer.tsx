import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { store, update } from '@/routes/kategori-produk';
import type { KategoriProduk, SubBidang } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface KategoriProdukDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    kategoriProduk?: KategoriProduk | null;
    subBidangs?: SubBidang[];
}

function KategoriProdukDrawerContent({
    isOpen,
    onClose,
    onBack,
    kategoriProduk,
    subBidangs: propSubBidangs,
}: KategoriProdukDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const subBidangs: SubBidang[] =
        propSubBidangs && propSubBidangs.length > 0
            ? propSubBidangs
            : sharedMaster.subBidangs || [];

    const isEdit = !!kategoriProduk;
    const [namaKategori, setNamaKategori] = useState(
        kategoriProduk?.nama_kategori || '',
    );
    const [subBidangId, setSubBidangId] = useState(
        kategoriProduk?.sub_bidang_id || subBidangs[0]?.id || '',
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload = {
            nama_kategori: namaKategori,
            sub_bidang_id: subBidangId,
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setIsSubmitting(false);
                onClose();
            },
            onError: (errs: Record<string, string>) => {
                setIsSubmitting(false);
                setErrors(errs);
            },
        };

        if (isEdit && kategoriProduk) {
            router.put(update.url(kategoriProduk.id), payload, options);
        } else {
            router.post(store.url(), payload, options);
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Kategori Produk' : 'Tambah Kategori Produk'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Kategori'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="kategori-produk-nama"
                        className="text-xs font-semibold text-foreground"
                    >
                        Nama Kategori{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        id="kategori-produk-nama"
                        name="nama_kategori"
                        type="text"
                        value={namaKategori}
                        onChange={(e) => setNamaKategori(e.target.value)}
                        placeholder="Contoh: Sayuran Buah"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden md:text-xs"
                        required
                    />
                    {errors.nama_kategori && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_kategori}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Induk Sub Bidang{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={subBidangId}
                        onChange={(val) => setSubBidangId(val)}
                        options={subBidangs.map((s) => ({
                            value: s.id,
                            label: s.nama_sub_bidang,
                            sublabel: s.bidang?.nama_bidang || undefined,
                        }))}
                        placeholder="Pilih sub bidang menaungi..."
                    />
                    {errors.sub_bidang_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.sub_bidang_id}
                        </p>
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * KategoriProdukDrawer - Form slide-out Tambah / Ubah Kategori Produk (tingkat 3 klasifikasi).
 */
export function KategoriProdukDrawer(props: KategoriProdukDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <KategoriProdukDrawerContent
            key={props.kategoriProduk?.id ?? 'new-kategori-produk'}
            {...props}
        />
    );
}

export default KategoriProdukDrawer;
