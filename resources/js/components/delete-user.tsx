import { Form } from '@inertiajs/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="rounded-xl border border-status-danger-border/40 bg-card p-5 shadow-botanical-sm sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-status-danger-border bg-status-danger text-status-danger-foreground">
                    <AlertTriangle className="size-4" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                        Hapus Akun Pengguna
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Tutup dan hapus akun Anda secara permanen beserta
                        seluruh data terkait.
                    </p>
                </div>
            </div>

            <div className="mt-4 space-y-4">
                <div className="rounded-lg border border-status-danger-border bg-status-danger p-3 text-xs text-status-danger-foreground">
                    <p className="font-bold">Peringatan Penting</p>
                    <p className="mt-0.5 leading-relaxed opacity-90">
                        Tindakan ini bersifat permanen dan tidak dapat
                        dibatalkan. Seluruh data akun, profil, dan akses hak
                        kelola Anda akan dihapus dari sistem.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            variant="destructive"
                            size="sm"
                            data-test="delete-user-button"
                            className="gap-1.5 font-semibold"
                        >
                            <Trash2 className="size-3.5" />
                            <span>Hapus Akun Saya</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle>Konfirmasi Penghapusan Akun</DialogTitle>
                        <DialogDescription>
                            Apakah Anda benar-benar yakin ingin menghapus akun
                            ini secara permanen? Seluruh sumber daya dan data
                            yang terkait akan terhapus. Masukkan kata sandi Anda
                            untuk melanjutkan.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="mt-4 space-y-4"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-1.5">
                                        <Label
                                            htmlFor="password"
                                            className="text-xs font-semibold text-foreground"
                                        >
                                            Konfirmasi Kata Sandi
                                        </Label>

                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Masukkan kata sandi Anda"
                                            autoComplete="current-password"
                                            className="h-9 text-xs"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <DialogFooter className="gap-2 pt-2">
                                        <DialogClose asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Batal
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            disabled={processing}
                                            asChild
                                        >
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                Hapus Akun Permanen
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
