import { usePasskeyRegister } from '@laravel/passkeys/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    onSuccess: () => void;
};

export default function PasskeyRegistration({ onSuccess }: Props) {
    const [name, setName] = useState(() => {
        const ua = navigator.userAgent;

        const browser = [
            { pattern: /Edg|Edge/, name: 'Edge' },
            { pattern: /OPR|Opera|OPiOS/, name: 'Opera' },
            { pattern: /Firefox|FxiOS/, name: 'Firefox' },
            { pattern: /Chrome|CriOS/, name: 'Chrome' },
            { pattern: /Safari/, name: 'Safari' },
        ].find(({ pattern }) => pattern.test(ua))?.name;

        const os = [
            { pattern: /iPhone/, name: 'iPhone' },
            { pattern: /iPad|Macintosh(?=.*Mobile)/, name: 'iPad' },
            { pattern: /Android/, name: 'Android' },
            { pattern: /Mac/, name: 'Mac' },
            { pattern: /Windows/, name: 'Windows' },
        ].find(({ pattern }) => pattern.test(ua))?.name;

        return [browser, os].filter(Boolean).join(' on ') || '';
    });

    const [showForm, setShowForm] = useState(false);
    const { register, isLoading, error, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setName('');
            setShowForm(false);
            onSuccess();
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        await register(name);
    };

    const handleCancel = () => {
        setShowForm(false);
        setName('');
    };

    if (!isSupported) {
        return (
            <div className="text-xs text-muted-foreground">
                Peramban (browser) ini belum mendukung fitur kunci sandi
                (passkey).
            </div>
        );
    }

    if (!showForm) {
        return (
            <Button
                size="sm"
                variant="outline"
                onClick={() => setShowForm(true)}
                className="gap-1.5 font-semibold"
            >
                Tambah Kunci Sandi
            </Button>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border border-border/80 bg-muted/40 p-4 text-xs"
        >
            <div className="grid gap-1.5">
                <Label
                    htmlFor="passkey-name"
                    className="text-xs font-semibold text-foreground"
                >
                    Nama Perangkat Kunci Sandi
                </Label>
                <Input
                    id="passkey-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Laptop Kantor, iPhone Pribadi"
                    className="h-9 text-xs"
                    autoFocus
                />
                <p className="text-[11px] text-muted-foreground">
                    Nama ini memudahkan Anda mengenali perangkat otorisasi di
                    masa mendatang.
                </p>
            </div>

            {error && <InputError message={error} />}

            <div className="flex items-center gap-2 pt-1">
                <Button
                    size="sm"
                    type="submit"
                    disabled={isLoading || !name.trim()}
                    className="font-semibold"
                >
                    {isLoading ? 'Mendaftarkan...' : 'Daftarkan Kunci Sandi'}
                </Button>
                <Button
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={handleCancel}
                >
                    Batal
                </Button>
            </div>
        </form>
    );
}
