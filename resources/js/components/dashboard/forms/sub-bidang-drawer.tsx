import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { store, update } from '@/routes/sub-bidang';
import type { Bidang, SubBidang } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface SubBidangDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    subBidang?: SubBidang | null;
    bidangs?: Bidang[];
}

function SubBidangDrawerContent({
    isOpen,
    onClose,
    onBack,
    subBidang,
    bidangs: propBidangs,
}: SubBidangDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const bidangs: Bidang[] =
        propBidangs && propBidangs.length > 0
            ? propBidangs
            : sharedMaster.bidangs || [];

    const isEdit = !!subBidang;
    const [namaSubBidang, setNamaSubBidang] = useState(
        subBidang?.nama_sub_bidang || '',
    );
    const [bidangId, setBidangId] = useState(
        subBidang?.bidang_id || bidangs[0]?.id || '',
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload = {
            nama_sub_bidang: namaSubBidang,
            bidang_id: bidangId,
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

        if (isEdit && subBidang) {
            router.put(update.url(subBidang.id), payload, options);
        } else {
            router.post(store.url(), payload, options);
        }
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Sub Bidang' : 'Tambah Sub Bidang'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Sub Bidang'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Sub Bidang{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={namaSubBidang}
                        onChange={(e) => setNamaSubBidang(e.target.value)}
                        placeholder="Contoh: Sayuran Daun"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama_sub_bidang && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_sub_bidang}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Induk Bidang{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={bidangId}
                        onChange={(val) => setBidangId(val)}
                        options={bidangs.map((b) => ({
                            value: b.id,
                            label: b.nama_bidang,
                        }))}
                        placeholder="Pilih bidang menaungi..."
                    />
                    {errors.bidang_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.bidang_id}
                        </p>
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * SubBidangDrawer - Form slide-out untuk Tambah / Ubah Sub Bidang (tingkat 2 klasifikasi).
 */
export function SubBidangDrawer(props: SubBidangDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <SubBidangDrawerContent
            key={props.subBidang?.id ?? 'new-sub-bidang'}
            {...props}
        />
    );
}

export default SubBidangDrawer;
