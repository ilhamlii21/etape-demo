import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatKecamatan } from '@/lib/utils';
import { store, update } from '@/routes/lahan';
import type { Lahan, Kecamatan, User } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface LahanDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    lahan?: Lahan | null;
    kecamatans?: Kecamatan[];
    petanis?: User[];
}

function LahanDrawerContent({
    isOpen,
    onClose,
    onBack,
    lahan,
    kecamatans: propKecamatans,
    petanis: propPetanis,
}: LahanDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const kecamatans: Kecamatan[] =
        propKecamatans && propKecamatans.length > 0
            ? propKecamatans
            : sharedMaster.kecamatans || [];
    const petanis: User[] =
        propPetanis && propPetanis.length > 0
            ? propPetanis
            : sharedMaster.petanis || [];

    const isEdit = !!lahan;
    const [namaLahan, setNamaLahan] = useState(lahan?.nama_lahan || '');
    const [userId, setUserId] = useState(
        lahan?.user_id || petanis[0]?.id || '',
    );
    const [kecamatanId, setKecamatanId] = useState(
        lahan?.kecamatan_id || kecamatans[0]?.id || '',
    );
    const [luasLahan, setLuasLahan] = useState<string | number>(
        lahan?.luas_lahan || '',
    );
    const [kapasitas, setKapasitas] = useState<string | number>(
        lahan?.kapasitas ?? '',
    );
    const [statusLahan, setStatusLahan] = useState<
        'aktif' | 'inaktif' | 'belum_verifikasi'
    >(lahan?.status_lahan || 'aktif');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: {
            user_id: string;
            kecamatan_id: string;
            luas_lahan: number;
            status_lahan: 'aktif' | 'inaktif' | 'belum_verifikasi';
            nama_lahan?: string;
            kapasitas?: number;
        } = {
            user_id: userId,
            kecamatan_id: kecamatanId,
            luas_lahan: Number(luasLahan),
            status_lahan: statusLahan,
        };

        if (namaLahan.trim()) {
            payload.nama_lahan = namaLahan.trim();
        }

        if (kapasitas !== '' && kapasitas !== null && kapasitas !== undefined) {
            payload.kapasitas = Number(kapasitas);
        }

        if (isEdit && lahan) {
            router.put(update.url(lahan.id), payload, {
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
            title={isEdit ? 'Ubah Lahan' : 'Tambah Lahan'}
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
                            {isEdit ? 'Simpan Perubahan' : 'Tambah Lahan'}
                        </span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Group 1: Identitas Lahan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama / Blok Lahan{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <input
                        type="text"
                        value={namaLahan}
                        onChange={(e) => setNamaLahan(e.target.value)}
                        placeholder="Contoh: Lahan Blok Timur / Petak A"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                    />
                    {errors.nama_lahan && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama_lahan}
                        </p>
                    )}
                </div>

                {/* Field 2: Pemilik / Petani */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Petani Pemilik{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={userId}
                        onChange={(val) => setUserId(val)}
                        options={petanis.map((p) => ({
                            value: p.id,
                            label: `${p.nama} (${p.email})`,
                        }))}
                        placeholder="Pilih petani pemilik..."
                    />
                    {errors.user_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.user_id}
                        </p>
                    )}
                </div>

                {/* Field 3: Lokasi Kecamatan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Kecamatan{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={kecamatanId}
                        onChange={(val) => setKecamatanId(val)}
                        options={kecamatans.map((kec) => ({
                            value: kec.id,
                            label: formatKecamatan(kec.nama),
                        }))}
                        placeholder="Pilih kecamatan..."
                    />
                    {errors.kecamatan_id && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.kecamatan_id}
                        </p>
                    )}
                </div>

                {/* Grid 2-Kolom: Luas Area & Kapasitas Tanaman */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Luas Area (m²){' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                step="1"
                                min="1"
                                value={luasLahan}
                                onChange={(e) => setLuasLahan(e.target.value)}
                                placeholder="Contoh: 5000"
                                className="h-9 w-full rounded-lg border border-border/80 bg-card pr-10 pl-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                required
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                                m²
                            </span>
                        </div>
                        {errors.luas_lahan && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.luas_lahan}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Kapasitas Tanaman{' '}
                            <span className="text-xs font-normal text-muted-foreground">
                                (Opsional)
                            </span>
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={kapasitas}
                            onChange={(e) => setKapasitas(e.target.value)}
                            placeholder="Contoh: 5000"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground tabular-nums focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        />
                        {errors.kapasitas && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.kapasitas}
                            </p>
                        )}
                    </div>
                </div>

                {/* Status Lahan */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Status Lahan
                    </label>
                    <SearchableSelect
                        value={statusLahan}
                        onChange={(val) =>
                            setStatusLahan(
                                val as 'aktif' | 'inaktif' | 'belum_verifikasi',
                            )
                        }
                        options={[
                            { value: 'aktif', label: 'Aktif' },
                            {
                                value: 'belum_verifikasi',
                                label: 'Belum Verifikasi',
                            },
                            { value: 'inaktif', label: 'Inaktif' },
                        ]}
                    />
                    {errors.status_lahan && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.status_lahan}
                        </p>
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * LahanDrawer - Form slide-out untuk Registrasi / Ubah Lahan (Figma 14:1395 / 14:1707).
 */
export function LahanDrawer(props: LahanDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <LahanDrawerContent key={props.lahan?.id ?? 'new-lahan'} {...props} />
    );
}

export default LahanDrawer;
