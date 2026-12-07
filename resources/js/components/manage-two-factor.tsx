import { Form } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Button } from '@/components/ui/button';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { disable, enable } from '@/routes/two-factor';

export type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function ManageTwoFactor(props: Props) {
    const requiresConfirmation = props.requiresConfirmation ?? false;
    const twoFactorEnabled = props.twoFactorEnabled ?? false;

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    if (!(props.canManageTwoFactor ?? false)) {
        return null;
    }

    return (
        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ShieldCheck className="size-4" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                        Autentikasi Dua Faktor (2FA)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Tambahkan lapisan keamanan ekstra dengan memverifikasi
                        kode 6-digit saat masuk.
                    </p>
                </div>
            </div>

            <div className="mt-5 space-y-4 text-xs">
                {twoFactorEnabled ? (
                    <div className="flex flex-col items-start space-y-4">
                        <div className="rounded-lg border border-status-success-border bg-status-success p-3 text-status-success-foreground">
                            <p className="font-semibold">
                                Autentikasi dua faktor saat ini aktif pada akun
                                Anda.
                            </p>
                            <p className="mt-0.5 opacity-90">
                                Anda akan dimintai kode keamanan acak dari
                                aplikasi autentikator (Google Authenticator /
                                Authy) setiap kali masuk.
                            </p>
                        </div>

                        <div className="relative inline">
                            <Form {...disable.form()}>
                                {({ processing }) => (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        type="submit"
                                        disabled={processing}
                                        className="font-semibold"
                                    >
                                        Nonaktifkan 2FA
                                    </Button>
                                )}
                            </Form>
                        </div>

                        <TwoFactorRecoveryCodes
                            recoveryCodesList={recoveryCodesList}
                            fetchRecoveryCodes={fetchRecoveryCodes}
                            errors={errors}
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-start space-y-4">
                        <div className="rounded-lg border border-border/80 bg-muted/40 p-3 text-muted-foreground">
                            <p className="font-semibold text-foreground">
                                2FA belum diaktifkan.
                            </p>
                            <p className="mt-0.5">
                                Saat diaktifkan, Anda wajib memasukkan kode
                                verifikasi 6-digit dari aplikasi autentikator di
                                ponsel Anda untuk mencegah akses ilegal.
                            </p>
                        </div>

                        <div>
                            {hasSetupData ? (
                                <Button
                                    size="sm"
                                    onClick={() => setShowSetupModal(true)}
                                    className="gap-1.5 font-semibold"
                                >
                                    <ShieldCheck className="size-3.5" />
                                    <span>Lanjutkan Konfigurasi 2FA</span>
                                </Button>
                            ) : (
                                <Form
                                    {...enable.form()}
                                    onSuccess={() => setShowSetupModal(true)}
                                >
                                    {({ processing }) => (
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={processing}
                                            className="gap-1.5 font-semibold"
                                        >
                                            <ShieldCheck className="size-3.5" />
                                            <span>Aktifkan 2FA</span>
                                        </Button>
                                    )}
                                </Form>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <TwoFactorSetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                twoFactorEnabled={twoFactorEnabled}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </div>
    );
}
