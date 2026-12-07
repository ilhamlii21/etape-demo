import { router } from '@inertiajs/react';
import { Fingerprint } from 'lucide-react';
import { destroy } from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyRegistrationController';
import PasskeyItem from '@/components/passkey-item';
import PasskeyRegistration from '@/components/passkey-register';
import type { Passkey } from '@/types/auth';

export type Props = {
    canManagePasskeys?: boolean;
    passkeys?: Passkey[];
};

const EmptyState = () => {
    return (
        <div className="p-6 text-center text-xs text-muted-foreground">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Fingerprint className="size-6" />
            </div>
            <p className="font-semibold text-foreground">
                Belum Ada Kunci Sandi Terdaftar
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
                Tambahkan kunci sandi untuk masuk tanpa perlu mengingat kata
                sandi.
            </p>
        </div>
    );
};

export default function ManagePasskeys(props: Props) {
    const passkeys = props.passkeys ?? [];

    const handleDelete = (id: number, onError: () => void) => {
        router.delete(destroy.url(id), {
            preserveScroll: true,
            onError,
        });
    };

    const handleRegisterSuccess = () => {
        router.reload();
    };

    if (!(props.canManagePasskeys ?? false)) {
        return null;
    }

    return (
        <div className="rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Fingerprint className="size-4" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                        Kunci Sandi (Passkeys)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Kelola autentikasi biometrik (sidik jari, wajah, atau
                        kunci fisik) untuk masuk tanpa kata sandi.
                    </p>
                </div>
            </div>

            <div className="mt-5 space-y-4">
                <div className="overflow-hidden rounded-lg border border-border/80 bg-muted/20">
                    {passkeys.length > 0 ? (
                        passkeys.map((passkey) => (
                            <PasskeyItem
                                key={passkey.id}
                                passkey={passkey}
                                onDelete={handleDelete}
                            />
                        ))
                    ) : (
                        <EmptyState />
                    )}
                </div>

                <PasskeyRegistration onSuccess={handleRegisterSuccess} />
            </div>
        </div>
    );
}
