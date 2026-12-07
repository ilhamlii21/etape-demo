import type { FormDataConvertible } from '@inertiajs/core';
import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus, Save } from 'lucide-react';
import React, { useState } from 'react';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { Button } from '@/components/ui/button';
import ImageUpload from '@/components/ui/image-upload';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { store, update } from '@/routes/kecamatan';
import type { ChapterPasar, Kecamatan } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface KecamatanDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    kecamatan?: Kecamatan | null;
    chapters?: ChapterPasar[];
}

function KecamatanDrawerContent({
    isOpen,
    onClose,
    onBack,
    kecamatan,
    chapters: propChapters,
}: KecamatanDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const chapters: ChapterPasar[] =
        propChapters && propChapters.length > 0
            ? propChapters
            : sharedMaster.chapters || [];

    const isEdit = !!kecamatan;
    const [nama, setNama] = useState(kecamatan?.nama || '');
    const [chapterPasarId, setChapterPasarId] = useState(
        kecamatan?.chapter_pasar_id || chapters[0]?.id || '',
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
        if (!fotoBaru || !kecamatan) {
            return;
        }

        router.post(
            `/kecamatan/${kecamatan.id}/foto`,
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
        if (!kecamatan) {
            return;
        }

        router.delete(`/kecamatan/${kecamatan.id}/foto`, {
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

        const payload: Record<string, FormDataConvertible> = {
            nama,
            chapter_pasar_id: chapterPasarId,
        };

        if (isEdit && kecamatan) {
            router.put(update.url(kecamatan.id), payload, {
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
            title={isEdit ? 'Ubah Kecamatan' : 'Tambah Kecamatan'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Kecamatan'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                {/* Field 1: Nama Kecamatan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Kecamatan{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Masukkan nama kecamatan"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama}
                        </p>
                    )}
                </div>

                {/* Field 2: Induk Chapter Pasar */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Induk Chapter Pasar{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={chapterPasarId}
                        onChange={(val) => setChapterPasarId(val)}
                        options={chapters.map((c) => ({
                            value: c.id,
                            label: c.nama,
                        }))}
                        placeholder="Pilih chapter menaungi..."
                    />
                    {errors.chapter_pasar_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.chapter_pasar_id}
                        </p>
                    )}
                </div>

                {/* Foto */}
                <div className="flex flex-col gap-1.5 border-t border-border/60 pt-4">
                    <ImageUpload
                        key={uploadKey}
                        label="Foto Kecamatan"
                        aspectHint="16:9"
                        currentUrl={isEdit ? kecamatan?.foto_url : undefined}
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
                            title="Hapus Foto Kecamatan"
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
 * KecamatanDrawer - Form slide-out untuk Tambah / Ubah Kecamatan (Figma 14:5276).
 */
export function KecamatanDrawer(props: KecamatanDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <KecamatanDrawerContent
            key={props.kecamatan?.id ?? 'new-kecamatan'}
            {...props}
        />
    );
}

export default KecamatanDrawer;
