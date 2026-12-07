import { router, usePage } from '@inertiajs/react';
import { Loader2, Users, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { register, update } from '@/routes/petani';
import type { User, ChapterPasar } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

interface PetaniDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    petani?: User | null;
    chapters?: ChapterPasar[];
}

const DEFAULT_POKTAN_OPTIONS = [
    'Poktan Tani Makmur',
    'Poktan Sri Rejeki',
    'Poktan Subur Sejahtera',
    'Poktan Tani Maju',
    'Poktan Sumber Rejeki',
    'Poktan Suka Maju',
    'Poktan Karya Tani',
    'Poktan Bina Tani Sejahtera',
];

function PetaniDrawerContent({
    isOpen,
    onClose,
    onBack,
    petani,
    chapters: propChapters,
}: PetaniDrawerProps) {
    const page = usePage();
    const authUser = page.props.auth.user;
    const isAdminChapter = authUser?.role === 'admin_chapter';
    const assignedChapterId = isAdminChapter
        ? authUser?.chapter_pasar_id || ''
        : '';

    const sharedMaster = page.props.master ?? {};
    const chapters: ChapterPasar[] =
        propChapters && propChapters.length > 0
            ? propChapters
            : sharedMaster.chapters || [];

    const assignedChapterName =
        chapters.find((c) => c.id === assignedChapterId)?.nama ||
        authUser?.chapter_pasar?.nama ||
        'Chapter Anda';

    const isEdit = !!petani;
    const initialPoktan = petani?.kelompok_tani || '';
    const isInitialCustom =
        !!petani?.kelompok_tani &&
        !DEFAULT_POKTAN_OPTIONS.includes(petani.kelompok_tani);

    const [nama, setNama] = useState(petani?.nama || '');
    const [email, setEmail] = useState(petani?.email || '');
    const [kontak, setKontak] = useState(petani?.kontak || '');
    const [password, setPassword] = useState(petani ? '' : 'password123');
    const [chapterPasarId, setChapterPasarId] = useState(
        petani?.chapter_pasar_id || assignedChapterId || chapters[0]?.id || '',
    );
    const [selectedPoktan, setSelectedPoktan] = useState(
        isInitialCustom ? '__custom__' : initialPoktan,
    );
    const [customPoktan, setCustomPoktan] = useState(
        isInitialCustom ? petani?.kelompok_tani || '' : '',
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const finalKelompokTani =
        selectedPoktan === '__custom__'
            ? customPoktan.trim()
            : selectedPoktan.trim();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, string | null | undefined> = {
            nama,
            email,
            kontak: kontak || undefined,
            chapter_pasar_id: isAdminChapter
                ? assignedChapterId
                : chapterPasarId,
            kelompok_tani: finalKelompokTani || null,
        };

        if (password) {
            payload.password = password;
            payload.password_confirmation = password;
        }

        if (isEdit && petani) {
            router.put(update.url(petani.id), payload, {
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
            router.post(register.url(), payload, {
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
            title={isEdit ? 'Ubah Petani Mitra' : 'Tambah Petani Mitra'}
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
                        type="submit"
                        form="petani-form"
                        size="sm"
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
                            {isSubmitting
                                ? 'Menyimpan...'
                                : isEdit
                                  ? 'Simpan Perubahan'
                                  : 'Registrasi Petani'}
                        </span>
                    </Button>
                </>
            }
        >
            <form
                id="petani-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
            >
                {/* Field 1: Nama Lengkap */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Lengkap Petani{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Contoh: Slamet Raharjo"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required
                    />
                    {errors.nama && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.nama}
                        </p>
                    )}
                </div>

                {/* Grid 2-Kolom: Email & Kontak */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Alamat Email{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="slamet.tani@etape.id"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                        {errors.email && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Nomor Kontak / WhatsApp
                        </label>
                        <input
                            type="text"
                            value={kontak}
                            onChange={(e) => setKontak(e.target.value)}
                            placeholder="Contoh: 081234567890"
                            className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        />
                        {errors.kontak && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.kontak}
                            </p>
                        )}
                    </div>
                </div>

                {/* Field 4: Password */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Kata Sandi{' '}
                        {isEdit ? (
                            <span className="text-xs font-normal text-muted-foreground">
                                (Kosongkan jika tidak diubah)
                            </span>
                        ) : (
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        )}
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-9 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                        required={!isEdit}
                    />
                    {errors.password && (
                        <p className="text-xs text-status-danger-foreground">
                            {errors.password}
                        </p>
                    )}
                </div>

                {/* Field 5: Chapter Afiliasi */}
                {isAdminChapter ? (
                    <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-xs">
                        <p className="text-[10px] font-bold text-primary">
                            Afiliasi Chapter Otomatis
                        </p>
                        <p className="mt-0.5 font-bold text-foreground">
                            {assignedChapterName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                            Petani otomatis terhubung ke chapter pasar Anda.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Afiliasi Chapter Pasar{' '}
                            <span className="text-status-danger-foreground">
                                *
                            </span>
                        </label>
                        <SearchableSelect
                            value={chapterPasarId}
                            onChange={(val) => setChapterPasarId(val)}
                            options={chapters.map((c) => ({
                                value: c.id,
                                label: c.nama,
                            }))}
                            placeholder="Pilih chapter pasar..."
                        />
                        {errors.chapter_pasar_id && (
                            <p className="text-xs text-status-danger-foreground">
                                {errors.chapter_pasar_id}
                            </p>
                        )}
                    </div>
                )}

                {/* Field 6: Kelompok Tani */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs">
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            <Users className="size-3.5 text-primary" />
                            <span>Kelompok Tani Binaan (Opsional)</span>
                        </label>
                        {selectedPoktan && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedPoktan('');
                                    setCustomPoktan('');
                                }}
                                className="text-[11px] font-semibold text-primary hover:underline"
                            >
                                Kosongkan
                            </button>
                        )}
                    </div>

                    <SearchableSelect
                        value={selectedPoktan}
                        onChange={(val) => setSelectedPoktan(val)}
                        options={[
                            {
                                value: '',
                                label: '-- Petani Mandiri (Tanpa Poktan) --',
                            },
                            ...DEFAULT_POKTAN_OPTIONS.map((poktan) => ({
                                value: poktan,
                                label: poktan,
                            })),
                            {
                                value: '__custom__',
                                label: '+ Tambah / Ketik Kelompok Tani Lainnya...',
                            },
                        ]}
                        placeholder="Pilih atau cari kelompok tani..."
                    />

                    {selectedPoktan === '__custom__' && (
                        <input
                            type="text"
                            value={customPoktan}
                            onChange={(e) => setCustomPoktan(e.target.value)}
                            placeholder="e.g., Poktan Subur Asri"
                            className="h-9 w-full rounded-lg border border-primary bg-card px-3 text-xs text-foreground focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            required
                        />
                    )}
                </div>
            </form>
        </SlideOverDrawer>
    );
}

/**
 * PetaniDrawer - Form slide-out untuk Registrasi / Ubah Petani Mitra beserta Kelompok Tani (Figma 14:4614 / 14:5327).
 */
export function PetaniDrawer(props: PetaniDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <PetaniDrawerContent
            key={props.petani?.id ?? 'new-petani'}
            {...props}
        />
    );
}

export default PetaniDrawer;
