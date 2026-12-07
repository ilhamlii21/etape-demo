import { router } from '@inertiajs/react';
import { Loader2, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { store, update } from '@/routes/bidang';
import type { Bidang } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface BidangDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    bidang?: Bidang | null;
}

function BidangDrawerContent({
    isOpen,
    onClose,
    onBack,
    bidang,
}: BidangDrawerProps) {
    const isEdit = !!bidang;
    const [namaBidang, setNamaBidang] = useState(bidang?.nama_bidang || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload = { nama_bidang: namaBidang };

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

        if (isEdit && bidang) {
            router.put(update.url(bidang.id), payload, options);
        } else {
            router.post(store.url(), payload, options);
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Bidang' : 'Tambah Bidang'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Bidang'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Bidang{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={namaBidang}
                        onChange={(e) => setNamaBidang(e.target.value)}
                        placeholder="Contoh: Tanaman Pangan"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama_bidang && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_bidang}
                        </p>
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * BidangDrawer - Form slide-out untuk Tambah / Ubah Bidang (tingkat 1 klasifikasi).
 */
export function BidangDrawer(props: BidangDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <BidangDrawerContent
            key={props.bidang?.id ?? 'new-bidang'}
            {...props}
        />
    );
}

export default BidangDrawer;
