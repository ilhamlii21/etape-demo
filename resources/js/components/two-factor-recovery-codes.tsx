import { Form } from '@inertiajs/react';
import { Eye, EyeOff, LockKeyhole, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { regenerateRecoveryCodes } from '@/routes/two-factor';

type Props = {
    recoveryCodesList: string[];
    fetchRecoveryCodes: () => Promise<void>;
    errors: string[];
};

export default function TwoFactorRecoveryCodes({
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
}: Props) {
    const [codesAreVisible, setCodesAreVisible] = useState<boolean>(false);
    const codesSectionRef = useRef<HTMLDivElement | null>(null);
    const canRegenerateCodes = recoveryCodesList.length > 0 && codesAreVisible;

    const toggleCodesVisibility = useCallback(async () => {
        if (!codesAreVisible && !recoveryCodesList.length) {
            await fetchRecoveryCodes();
        }

        setCodesAreVisible(!codesAreVisible);

        if (!codesAreVisible) {
            setTimeout(() => {
                codesSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                });
            });
        }
    }, [codesAreVisible, recoveryCodesList.length, fetchRecoveryCodes]);

    useEffect(() => {
        if (!recoveryCodesList.length) {
            fetchRecoveryCodes();
        }
    }, [recoveryCodesList.length, fetchRecoveryCodes]);

    const RecoveryCodeIconComponent = codesAreVisible ? EyeOff : Eye;

    return (
        <Card className="border border-border/80 bg-muted/30 shadow-xs">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <LockKeyhole
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                    />
                    <span>Kode Pemulihan Cadangan 2FA</span>
                </CardTitle>
                <CardDescription className="text-xs">
                    Kode pemulihan memungkinkan Anda masuk kembali jika
                    kehilangan akses ke aplikasi autentikator. Simpan kode ini
                    di tempat yang aman.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-2.5 select-none sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={toggleCodesVisibility}
                        className="gap-1.5 text-xs font-semibold"
                        aria-expanded={codesAreVisible}
                        aria-controls="recovery-codes-section"
                    >
                        <RecoveryCodeIconComponent
                            className="size-3.5"
                            aria-hidden="true"
                        />
                        <span>
                            {codesAreVisible ? 'Sembunyikan' : 'Tampilkan'} Kode
                            Pemulihan
                        </span>
                    </Button>

                    {canRegenerateCodes && (
                        <Form
                            {...regenerateRecoveryCodes.form()}
                            options={{ preserveScroll: true }}
                            onSuccess={fetchRecoveryCodes}
                        >
                            {({ processing }) => (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    type="submit"
                                    disabled={processing}
                                    className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                                    aria-describedby="regenerate-warning"
                                >
                                    <RefreshCw className="size-3.5" />
                                    <span>Buat Ulang Kode</span>
                                </Button>
                            )}
                        </Form>
                    )}
                </div>
                <div
                    id="recovery-codes-section"
                    className={`relative overflow-hidden transition-all duration-300 ${codesAreVisible ? 'h-auto opacity-100' : 'h-0 opacity-0'}`}
                    aria-hidden={!codesAreVisible}
                >
                    <div className="mt-3 space-y-3">
                        {errors?.length ? (
                            <AlertError errors={errors} />
                        ) : (
                            <>
                                <div
                                    ref={codesSectionRef}
                                    className="grid grid-cols-2 gap-2 rounded-lg border border-border/60 bg-card p-3.5 font-mono text-xs text-foreground tabular-nums"
                                    role="list"
                                    aria-label="Recovery codes"
                                >
                                    {recoveryCodesList.length ? (
                                        recoveryCodesList.map((code, index) => (
                                            <div
                                                key={index}
                                                role="listitem"
                                                className="rounded bg-muted/60 p-1 px-2 text-center font-bold select-text"
                                            >
                                                {code}
                                            </div>
                                        ))
                                    ) : (
                                        <div
                                            className="col-span-2 space-y-2"
                                            aria-label="Memuat kode pemulihan"
                                        >
                                            {Array.from(
                                                { length: 8 },
                                                (_, index) => (
                                                    <div
                                                        key={index}
                                                        className="h-4 animate-pulse rounded bg-muted-foreground/20"
                                                        aria-hidden="true"
                                                    />
                                                ),
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="text-[11px] text-muted-foreground select-none">
                                    <p id="regenerate-warning">
                                        Setiap kode hanya dapat digunakan 1 kali
                                        untuk masuk ke akun Anda. Jika membuat
                                        ulang kode, seluruh kode lama tidak lagi
                                        berlaku.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
