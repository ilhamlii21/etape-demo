import { Form, Head } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import type { Props as ManagePasskeysProps } from '@/components/manage-passkeys';
import ManagePasskeys from '@/components/manage-passkeys';
import type { Props as ManageTwoFactorProps } from '@/components/manage-two-factor';
import ManageTwoFactor from '@/components/manage-two-factor';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type Props = {
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col gap-6">
            <Head title="Keamanan Akun - ETAPE BMS" />

            {/* Kartu Perbarui Kata Sandi */}
            <div className="rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6">
                <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <KeyRound className="size-4" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-foreground sm:text-base">
                            Perbarui Kata Sandi
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Gunakan kombinasi kata sandi yang kuat dan aman
                            untuk melindungi akun Anda.
                        </p>
                    </div>
                </div>

                <Form
                    {...SecurityController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    resetOnError={[
                        'password',
                        'password_confirmation',
                        'current_password',
                    ]}
                    resetOnSuccess
                    onError={(errors) => {
                        if (errors.password) {
                            passwordInput.current?.focus();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                        }
                    }}
                    className="mt-5 space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="current_password"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Kata Sandi Saat Ini{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </Label>

                                <PasswordInput
                                    id="current_password"
                                    ref={currentPasswordInput}
                                    name="current_password"
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi saat ini"
                                    className="h-9 text-xs"
                                />

                                <InputError message={errors.current_password} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Kata Sandi Baru{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </Label>

                                <PasswordInput
                                    id="password"
                                    ref={passwordInput}
                                    name="password"
                                    autoComplete="new-password"
                                    placeholder="Masukkan kata sandi baru"
                                    passwordrules={props.passwordRules}
                                    className="h-9 text-xs"
                                />

                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Konfirmasi Kata Sandi Baru{' '}
                                    <span className="text-status-danger-foreground">
                                        *
                                    </span>
                                </Label>

                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    autoComplete="new-password"
                                    placeholder="Ulangi kata sandi baru"
                                    passwordrules={props.passwordRules}
                                    className="h-9 text-xs"
                                />

                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing}
                                    data-test="update-password-button"
                                    className="gap-1.5 font-semibold"
                                >
                                    <span>Simpan Kata Sandi</span>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            {/* Kartu Autentikasi Dua Faktor (2FA) */}
            <ManageTwoFactor
                canManageTwoFactor={props.canManageTwoFactor}
                requiresConfirmation={props.requiresConfirmation}
                twoFactorEnabled={props.twoFactorEnabled}
            />

            {/* Kartu Kunci Sandi (Passkeys) */}
            <ManagePasskeys
                canManagePasskeys={props.canManagePasskeys}
                passkeys={props.passkeys}
            />
        </div>
    );
}
