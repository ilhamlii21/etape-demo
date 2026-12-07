import { Form, Head, usePage, Link } from '@inertiajs/react';
import { CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import ProfilePhotoForm from '@/components/profile-photo-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatRole } from '@/constants';
import { fotoProfilUrl } from '@/lib/utils';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

type ProfileUserData = {
    id?: string;
    nama?: string;
    email?: string;
    kontak?: string | null;
    role?: string;
    kelompok_tani?: string | null;
    foto_url?: string | null;
    updated_at?: string | null;
    chapter_pasar?: {
        id: string;
        nama: string;
    } | null;
    created_at?: string;
};

type PageProps = {
    auth: Auth;
    profileUser?: ProfileUserData;
};

export default function Profile({
    mustVerifyEmail,
    status,
    profileUser,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    profileUser?: ProfileUserData;
}) {
    const { auth } = usePage<PageProps>().props;
    const user: ProfileUserData =
        profileUser || (auth.user as unknown as ProfileUserData) || {};

    const initial = (user?.nama || auth.user.nama || 'U')
        .charAt(0)
        .toUpperCase();
    const fotoUrl = fotoProfilUrl(user);

    return (
        <div className="flex flex-col gap-6">
            <Head title="Profil - ETAPE BMS" />

            {/* Kartu Informasi Profil Akun */}
            <div className="flex flex-col space-y-6 rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6">
                {/* Header Profil Terpadu (Menyatukan inisial avatar, nama, email, dan peran akun) */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-base font-bold text-primary shadow-xs">
                            {fotoUrl ? (
                                <img
                                    src={fotoUrl}
                                    alt={`Foto Profil ${user?.nama || auth.user.nama || ''}`.trim()}
                                    className="size-full object-cover"
                                />
                            ) : (
                                initial
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="truncate text-base font-bold text-foreground">
                                    {user?.nama || auth.user.nama}
                                </h2>
                                <span className="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                    <Shield className="size-3" />
                                    <span>{formatRole(user?.role)}</span>
                                </span>
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                                {user?.email || auth.user.email}
                                {user?.chapter_pasar?.nama
                                    ? ` • Chapter ${user.chapter_pasar.nama}`
                                    : ''}
                                {user?.kelompok_tani
                                    ? ` • ${user.kelompok_tani}`
                                    : ''}
                            </p>
                        </div>
                    </div>
                </div>

                <ProfilePhotoForm user={user} />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            {/* Input Nama Lengkap */}
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="nama"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Nama Lengkap{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </Label>
                                <Input
                                    id="nama"
                                    name="nama"
                                    defaultValue={user?.nama || auth.user.nama}
                                    required
                                    autoComplete="name"
                                    placeholder="Masukkan nama lengkap Anda"
                                    className="h-9 text-xs"
                                />
                                <InputError message={errors.nama} />
                            </div>

                            {/* Input Alamat Email */}
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Alamat Email{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    defaultValue={
                                        user?.email || auth.user.email
                                    }
                                    required
                                    autoComplete="username"
                                    placeholder="nama@domain.com"
                                    className="h-9 text-xs"
                                />
                                <InputError message={errors.email} />
                            </div>

                            {/* Input Nomor Kontak / WhatsApp */}
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="kontak"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Nomor Kontak / WhatsApp
                                </Label>
                                <Input
                                    id="kontak"
                                    type="tel"
                                    name="kontak"
                                    defaultValue={user?.kontak || ''}
                                    placeholder="Contoh: 081234567890"
                                    className="h-9 text-xs"
                                />
                                <InputError message={errors.kontak} />
                            </div>

                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div className="rounded-lg border border-status-warning-border bg-status-warning p-3 text-xs text-status-warning-foreground">
                                        <div className="flex items-start gap-2">
                                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                            <div>
                                                <p className="font-semibold">
                                                    Alamat email Anda belum
                                                    terverifikasi.
                                                </p>
                                                <Link
                                                    href={send()}
                                                    as="button"
                                                    className="mt-1 font-bold underline underline-offset-2 hover:opacity-80"
                                                >
                                                    Kirim ulang tautan
                                                    verifikasi email
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                )}

                            {status === 'verification-link-sent' && (
                                <div className="flex items-center gap-2 rounded-lg border border-status-success-border bg-status-success p-3 text-xs font-semibold text-status-success-foreground">
                                    <CheckCircle2 className="size-4 shrink-0" />
                                    <span>
                                        Tautan verifikasi baru telah berhasil
                                        dikirim ke alamat email Anda.
                                    </span>
                                </div>
                            )}

                            <div className="pt-1">
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing}
                                    data-test="update-profile-button"
                                    className="gap-1.5 font-semibold"
                                >
                                    <span>Simpan Perubahan</span>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            {/* Kartu Hapus Akun */}
            <DeleteUser />
        </div>
    );
}
