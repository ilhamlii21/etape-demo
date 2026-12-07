import { router } from '@inertiajs/react';
import { Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { Button } from '@/components/ui/button';
import ImageUpload from '@/components/ui/image-upload';
import { fotoProfilUrl } from '@/lib/utils';

type ProfilePhotoFormProps = {
    user: {
        foto_url?: string | null;
        updated_at?: string | null;
    };
};

/**
 * Form foto profil dua langkah: pilih & pratinjau, lalu "Simpan Foto".
 * Terpisah dari form data profil karena memakai rute sendiri
 * (`profile.foto.upload` / `profile.foto.hapus`).
 */
export default function ProfilePhotoForm({ user }: ProfilePhotoFormProps) {
    const [fotoBaru, setFotoBaru] = useState<File | null>(null);
    const [fotoError, setFotoError] = useState<string | undefined>();
    const [isMenyimpan, setIsMenyimpan] = useState(false);
    const [isHapusOpen, setIsHapusOpen] = useState(false);
    const [isMenghapus, setIsMenghapus] = useState(false);
    // Dinaikkan untuk me-remount ImageUpload (mengosongkan pratinjau internalnya).
    const [uploadKey, setUploadKey] = useState(0);

    const fotoSaatIni = fotoProfilUrl(user);

    const handleChange = (file: File | null) => {
        setFotoBaru(file);
        setFotoError(undefined);
    };

    const handleSimpan = () => {
        if (!fotoBaru) {
            return;
        }

        router.post(
            ProfileController.uploadFoto().url,
            { foto: fotoBaru },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setIsMenyimpan(true),
                onFinish: () => setIsMenyimpan(false),
                onError: (errors) => setFotoError(errors.foto),
                onSuccess: () => {
                    setFotoBaru(null);
                    setFotoError(undefined);
                    setUploadKey((key) => key + 1);
                },
            },
        );
    };

    const handleTutupHapus = () => {
        setIsHapusOpen(false);
        // ImageUpload sudah menyembunyikan foto saat ini; remount agar tampil lagi.
        setUploadKey((key) => key + 1);
    };

    const handleHapus = () => {
        router.delete(ProfileController.hapusFoto().url, {
            preserveScroll: true,
            onStart: () => setIsMenghapus(true),
            onFinish: () => {
                setIsMenghapus(false);
                setIsHapusOpen(false);
                // Berhasil: tampilkan keadaan kosong. Gagal: tampilkan foto lagi.
                setUploadKey((key) => key + 1);
            },
        });
    };

    return (
        <div className="space-y-2">
            <ImageUpload
                key={uploadKey}
                label="Foto Profil"
                aspectHint="1:1"
                currentUrl={fotoSaatIni}
                onChange={handleChange}
                onDeleteCurrentUrl={() => setIsHapusOpen(true)}
                disabled={isMenyimpan || isMenghapus}
                error={fotoError}
            />

            {fotoBaru && (
                <div className="flex items-center justify-end gap-3">
                    <p className="text-xs text-muted-foreground">
                        Foto belum disimpan.
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSimpan}
                        disabled={isMenyimpan}
                        className="gap-1.5 font-semibold"
                    >
                        {isMenyimpan ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Save className="size-3.5" />
                        )}
                        <span>Simpan Foto</span>
                    </Button>
                </div>
            )}

            <DeleteConfirmationModal
                isOpen={isHapusOpen}
                onClose={handleTutupHapus}
                onConfirm={handleHapus}
                title="Hapus Foto Profil"
                description="Apakah Anda yakin ingin menghapus foto profil ini? Foto akan dihapus permanen."
                isDeleting={isMenghapus}
            />
        </div>
    );
}
