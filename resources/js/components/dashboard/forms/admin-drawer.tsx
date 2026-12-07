import { router, usePage } from '@inertiajs/react';
import { Loader2, X, Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { store, update } from '@/routes/admin';
import type { User, ChapterPasar } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';

type AdminRole = 'super_admin' | 'admin_pusat' | 'admin_chapter';

interface AdminDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    admin?: User | null;
    chapters?: ChapterPasar[];
}

function AdminDrawerContent({
    isOpen,
    onClose,
    onBack,
    admin,
    chapters: propChapters,
}: AdminDrawerProps) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};
    const chapters: ChapterPasar[] =
        propChapters && propChapters.length > 0
            ? propChapters
            : sharedMaster.chapters || [];

    const isEdit = !!admin;
    const currentUserId = page.props.auth?.user?.id;
    const isSelf = isEdit && Boolean(admin?.id && admin.id === currentUserId);

    const initialRole: AdminRole =
        admin?.role === 'super_admin'
            ? 'super_admin'
            : admin?.role === 'admin_pusat'
              ? 'admin_pusat'
              : 'admin_chapter';

    const [nama, setNama] = useState(admin?.nama || '');
    const [email, setEmail] = useState(admin?.email || '');
    const [password, setPassword] = useState(admin ? '' : 'password123');
    const [role, setRole] = useState<AdminRole>(initialRole);
    const [chapterPasarId, setChapterPasarId] = useState(
        admin?.chapter_pasar_id || chapters[0]?.id || '',
    );
    const [kontak, setKontak] = useState(admin?.kontak || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const effectiveRole = isSelf ? initialRole : role;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const payload: Record<string, string | null | undefined> = {
            nama,
            email,
            role: effectiveRole,
            chapter_pasar_id:
                effectiveRole === 'admin_chapter' ? chapterPasarId : null,
            kontak: kontak || undefined,
        };

        if (password) {
            payload.password = password;
        }

        if (isEdit && admin) {
            router.put(update.url(admin.id), payload, {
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
            title={isEdit ? 'Ubah Admin' : 'Registrasi Akun Admin'}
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
                        form="admin-form"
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
                                  : 'Registrasi Admin'}
                        </span>
                    </Button>
                </>
            }
        >
            <form
                id="admin-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
            >
                {/* Field 1: Nama Lengkap */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Nama Lengkap{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <input
                        type="text"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Masukkan nama lengkap"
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
                            placeholder="admin@etape.com"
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

                {/* Field 3: Password */}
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

                {/* Field 5: Role Tingkat Akses */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        Tingkat Akses Admin{' '}
                        <span className="text-status-danger-foreground">*</span>
                    </label>
                    <SearchableSelect
                        value={effectiveRole}
                        disabled={isSelf}
                        onChange={(val) => setRole(val as AdminRole)}
                        options={[
                            {
                                value: 'super_admin',
                                label: 'Super Admin (Akses Penuh Seluruh Sistem)',
                            },
                            {
                                value: 'admin_pusat',
                                label: 'Admin Pusat (Pengelola Wilayah & Katalog Produk)',
                            },
                            {
                                value: 'admin_chapter',
                                label: 'Admin Chapter (Penanggung Jawab Chapter Pasar)',
                            },
                        ]}
                    />
                    {isSelf && (
                        <p className="text-[11px] text-muted-foreground">
                            Peran akun Anda sendiri tidak dapat diubah dari
                            formulir ini.
                        </p>
                    )}
                </div>

                {/* Field 6: Chapter Afiliasi */}
                {effectiveRole === 'admin_chapter' && (
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                            Penugasan Chapter Pasar{' '}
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
            </form>
        </SlideOverDrawer>
    );
}

/**
 * AdminDrawer - Form slide-out untuk Registrasi / Ubah Admin (Figma 14:5374).
 */
export function AdminDrawer(props: AdminDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <AdminDrawerContent key={props.admin?.id ?? 'new-admin'} {...props} />
    );
}

export default AdminDrawer;
