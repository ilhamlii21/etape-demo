import type { FormDataConvertible } from '@inertiajs/core';
import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus, Save, Search } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import ImageUpload from '@/components/ui/image-upload';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cleanKecamatan } from '@/lib/utils';
import { store, update } from '@/routes/chapter-pasar';
import type { ChapterPasar, Kecamatan, User } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface ChapterPasarDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    chapter?: ChapterPasar | null;
    kecamatans?: Kecamatan[];
    admins?: User[];
}

function ChapterPasarDrawerContent({
    isOpen,
    onClose,
    onBack,
    chapter,
    kecamatans: propKecamatans,
    admins: propAdmins,
}: ChapterPasarDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const kecamatans: Kecamatan[] = useMemo(
        () =>
            propKecamatans && propKecamatans.length > 0
                ? propKecamatans
                : sharedMaster.kecamatans || [],
        [propKecamatans, sharedMaster.kecamatans],
    );
    const admins: User[] =
        propAdmins && propAdmins.length > 0
            ? propAdmins
            : sharedMaster.admins || [];

    const isEdit = !!chapter;
    const [nama, setNama] = useState(chapter?.nama || '');
    const [selectedKecamatanIds, setSelectedKecamatanIds] = useState<string[]>(
        chapter?.kecamatan ? chapter.kecamatan.map((k) => k.id) : [],
    );
    const [adminUserId, setAdminUserId] = useState(
        chapter?.admin_penanggung_jawab
            ? chapter.admin_penanggung_jawab.id
            : '',
    );
    const [searchKecamatan, setSearchKecamatan] = useState('');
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
        if (!fotoBaru || !chapter) {
            return;
        }

        router.post(
            `/chapter-pasar/${chapter.id}/foto`,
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
        if (!chapter) {
            return;
        }

        router.delete(`/chapter-pasar/${chapter.id}/foto`, {
            preserveScroll: true,
            onStart: () => setIsHapusFoto(true),
            onFinish: () => {
                setIsHapusFoto(false);
                setIsHapusFotoOpen(false);
                setUploadKey((k) => k + 1);
            },
        });
    };

    const filteredKecamatans = useMemo(() => {
        if (!searchKecamatan.trim()) {
            return kecamatans;
        }

        const q = searchKecamatan.toLowerCase().trim();

        return kecamatans.filter(
            (k) =>
                k.nama.toLowerCase().includes(q) ||
                cleanKecamatan(k.nama).toLowerCase().includes(q),
        );
    }, [kecamatans, searchKecamatan]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, FormDataConvertible> = {
            nama,
            kecamatan_ids: selectedKecamatanIds,
            admin_user_id: adminUserId || null,
        };

        if (isEdit && chapter) {
            router.put(update.url(chapter.id), payload, {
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

    const toggleKecamatan = (id: string) => {
        setSelectedKecamatanIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id],
        );
    };

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            onBack={onBack}
            title={isEdit ? 'Ubah Chapter Pasar' : 'Tambah Chapter Pasar'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Daftarkan Chapter'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                {/* Field 1: Nama Chapter */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Chapter Pasar{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Contoh: Chapter Ajibarang"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama}
                        </p>
                    )}
                </div>

                {/* Field 2: Cakupan Kecamatan */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-foreground">
                            Cakupan Wilayah Kecamatan
                        </label>
                        {selectedKecamatanIds.length > 0 && (
                            <span className="text-[10px] font-semibold text-primary tabular-nums">
                                {selectedKecamatanIds.length} dipilih
                            </span>
                        )}
                    </div>

                    {/* Search Input Filter Kecamatan */}
                    <div className="relative flex h-8.5 w-full items-center">
                        <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                        <input
                            type="text"
                            value={searchKecamatan}
                            onChange={(e) => setSearchKecamatan(e.target.value)}
                            placeholder="Cari kecamatan..."
                            className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        />
                    </div>

                    <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-lg border border-border/80 bg-muted/30 p-2.5">
                        {filteredKecamatans.length === 0 ? (
                            <p className="py-3 text-center text-xs text-muted-foreground">
                                {kecamatans.length === 0
                                    ? 'Belum ada data kecamatan tersedia.'
                                    : 'Tidak ada kecamatan yang cocok.'}
                            </p>
                        ) : (
                            filteredKecamatans.map((kec) => (
                                <label
                                    key={kec.id}
                                    className="flex cursor-pointer items-center gap-2.5 rounded-md p-1.5 text-xs text-foreground hover:bg-muted"
                                >
                                    <Checkbox
                                        checked={selectedKecamatanIds.includes(
                                            kec.id,
                                        )}
                                        onCheckedChange={() =>
                                            toggleKecamatan(kec.id)
                                        }
                                    />
                                    <span className="font-medium text-foreground">
                                        Kec. {cleanKecamatan(kec.nama)}
                                    </span>
                                </label>
                            ))
                        )}
                    </div>
                </div>

                {/* Field 3: Admin Penanggung Jawab */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Admin Penanggung Jawab{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <SearchableSelect
                        value={adminUserId}
                        onChange={(val) => setAdminUserId(val)}
                        options={[
                            {
                                value: '',
                                label: '-- Pilih Admin (Opsional) --',
                            },
                            ...admins.map((adm) => ({
                                value: adm.id,
                                label: `${adm.nama} (${adm.role})`,
                            })),
                        ]}
                        placeholder="Pilih admin penanggung jawab..."
                    />
                </div>

                {/* Foto */}
                <div className="flex flex-col gap-1.5 border-t border-border/60 pt-4">
                    <ImageUpload
                        key={uploadKey}
                        label="Foto Chapter Pasar"
                        aspectHint="16:9"
                        currentUrl={isEdit ? chapter?.foto_url : undefined}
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
                            title="Hapus Foto Chapter Pasar"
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
 * ChapterPasarDrawer - Form slide-out untuk Menambah / Mengedit Chapter Pasar (Figma 14:1036 / 14:1348).
 */
export function ChapterPasarDrawer(props: ChapterPasarDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <ChapterPasarDrawerContent
            key={props.chapter?.id ?? 'new-chapter'}
            {...props}
        />
    );
}

export default ChapterPasarDrawer;
