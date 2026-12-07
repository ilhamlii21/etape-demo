import {
    LayoutGrid,
    RotateCcw,
    Rows3,
    Search,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { SearchableOption } from '@/components/ui/searchable-select';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cn } from '@/lib/utils';
import type { Bidang } from '@/types/dashboard';

/** Nilai bawaan urutan: tanpa parameter `sort` di URL. */
export const URUTAN_BAWAAN = '';

export const OPSI_URUTAN: SearchableOption[] = [
    { value: URUTAN_BAWAAN, label: 'Terbaru' },
    { value: 'stok_desc', label: 'Stok Terbanyak' },
    { value: 'stok_asc', label: 'Stok Tersedikit' },
];

export type TampilanKatalog = 'grid' | 'list';

/** Chip saring aktif yang siap dilepas satu per satu. */
export interface ChipAktif {
    kunci: string;
    label: string;
    onLepas: () => void;
}

/**
 * Kolom pencarian katalog dengan pintasan `/`. Pintasan `Ctrl/Cmd + K`
 * sengaja tidak dipakai di halaman publik: kombinasi itu milik Command
 * Palette.
 */
function KolomCari({
    nilaiAwal,
    onCari,
}: {
    nilaiAwal: string;
    onCari: (nilai: string) => void;
}) {
    const [lokal, setLokal] = useState(nilaiAwal);
    const [nilaiSebelumnya, setNilaiSebelumnya] = useState(nilaiAwal);
    const inputRef = useRef<HTMLInputElement>(null);

    if (nilaiAwal !== nilaiSebelumnya) {
        setNilaiSebelumnya(nilaiAwal);
        setLokal(nilaiAwal);
    }

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const tag = document.activeElement?.tagName.toLowerCase();
            const sedangKetik =
                tag === 'input' || tag === 'textarea' || tag === 'select';

            if (e.key === '/' && !sedangKetik) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onCari(lokal.trim());
            }}
            role="search"
            className="relative flex w-full min-w-0 items-center sm:w-auto sm:flex-1"
        >
            <label htmlFor="cari-produk-katalog" className="sr-only">
                Cari produk katalog...
            </label>

            <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                aria-hidden="true"
            />

            <input
                ref={inputRef}
                id="cari-produk-katalog"
                type="search"
                value={lokal}
                onChange={(e) => setLokal(e.target.value)}
                placeholder="Cari produk katalog..."
                className="h-9 w-full rounded-lg border border-border/80 bg-card pr-16 pl-9 text-xs text-foreground transition-colors duration-150 placeholder:text-muted-foreground focus:border-primary/60 focus:outline-hidden"
            />

            {lokal ? (
                <button
                    type="button"
                    onClick={() => {
                        setLokal('');
                        onCari('');
                        inputRef.current?.focus();
                    }}
                    aria-label="Kosongkan pencarian"
                    className="touch-target absolute right-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                >
                    <X className="size-3.5" />
                </button>
            ) : (
                <kbd
                    className="pointer-events-none absolute right-2.5 hidden items-center rounded-md border border-border/70 bg-muted px-1.5 py-0.5 font-sans text-[10px] font-semibold text-muted-foreground sm:flex"
                    aria-hidden="true"
                >
                    /
                </kbd>
            )}
        </form>
    );
}

/**
 * Pil penyaring Bidang. Dapat digeser mendatar di layar sempit — jumlah Bidang
 * tidak dibatasi, jadi deretannya tidak boleh memaksa bilah kendali membungkus
 * dan menggeser isi halaman.
 */
function PilBidang({
    daftar,
    aktifId,
    onPilih,
}: {
    daftar: Bidang[];
    aktifId?: string;
    onPilih: (id?: string) => void;
}) {
    const opsi = [
        { id: undefined, label: 'Semua Bidang' },
        ...daftar.map((b) => ({ id: b.id, label: b.nama_bidang })),
    ];

    return (
        <div
            role="group"
            aria-label="Saring Bidang"
            className="-mx-1 flex snap-x [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-1 pb-1"
        >
            {opsi.map((item) => {
                const aktif = aktifId === item.id;

                return (
                    <button
                        key={item.id ?? 'semua'}
                        type="button"
                        aria-pressed={aktif}
                        onClick={() => onPilih(item.id)}
                        className={cn(
                            'touch-target shrink-0 snap-start rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150',
                            aktif
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                        )}
                    >
                        {item.label}
                    </button>
                );
            })}
        </div>
    );
}

function TombolTampilan({
    tampilan,
    onUbah,
}: {
    tampilan: TampilanKatalog;
    onUbah: (mode: TampilanKatalog) => void;
}) {
    const opsi: { mode: TampilanKatalog; label: string; ikon: ReactNode }[] = [
        {
            mode: 'grid',
            label: 'Tampilan Kisi',
            ikon: <LayoutGrid className="size-3.5" />,
        },
        {
            mode: 'list',
            label: 'Tampilan Daftar',
            ikon: <Rows3 className="size-3.5" />,
        },
    ];

    return (
        <div
            role="group"
            aria-label="Tampilan Katalog"
            className="flex items-center rounded-lg border border-border/80 bg-card p-0.5"
        >
            {opsi.map((item) => (
                <button
                    key={item.mode}
                    type="button"
                    onClick={() => onUbah(item.mode)}
                    aria-pressed={tampilan === item.mode}
                    aria-label={item.label}
                    title={item.label}
                    className={cn(
                        'touch-target flex size-8 items-center justify-center rounded-md transition-colors duration-150',
                        tampilan === item.mode
                            ? 'bg-muted text-foreground'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {item.ikon}
                </button>
            ))}
        </div>
    );
}

export interface KatalogToolbarProps {
    cari: string;
    onCari: (nilai: string) => void;
    bidang: Bidang[];
    bidangAktif?: string;
    onPilihBidang: (id?: string) => void;
    urutan: string;
    onUrutkan: (nilai: string) => void;
    tampilan: TampilanKatalog;
    onUbahTampilan: (mode: TampilanKatalog) => void;
    jumlahSaringAktif: number;
    onBukaSaring: () => void;
    chips: ChipAktif[];
    onBatalSaring: () => void;
}

/**
 * Bilah kendali katalog: pencarian, penyaring Bidang, laci saring, urutan, dan
 * pilihan tampilan. Seluruh kendali menulis ke URL lewat pemanggilnya, sehingga
 * hasil saring dapat dibagikan dan dimuat ulang tanpa kehilangan konteks.
 */
export function KatalogToolbar({
    cari,
    onCari,
    bidang,
    bidangAktif,
    onPilihBidang,
    urutan,
    onUrutkan,
    tampilan,
    onUbahTampilan,
    jumlahSaringAktif,
    onBukaSaring,
    chips,
    onBatalSaring,
}: KatalogToolbarProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <KolomCari nilaiAwal={cari} onCari={onCari} />

                <div className="w-40 shrink-0">
                    <SearchableSelect
                        value={urutan}
                        onChange={onUrutkan}
                        options={OPSI_URUTAN}
                        size="sm"
                        clearable={false}
                        placeholder="Urutkan"
                    />
                </div>

                <button
                    type="button"
                    onClick={onBukaSaring}
                    className="touch-target flex h-8.5 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:border-primary/40"
                >
                    <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                    <span>Saring</span>
                    {jumlahSaringAktif > 0 && (
                        <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground tabular-nums">
                            {jumlahSaringAktif}
                        </span>
                    )}
                </button>

                <TombolTampilan tampilan={tampilan} onUbah={onUbahTampilan} />
            </div>

            <PilBidang
                daftar={bidang}
                aktifId={bidangAktif}
                onPilih={onPilihBidang}
            />

            {chips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    {chips.map((chip) => (
                        <span
                            key={chip.kunci}
                            className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border/80 bg-card py-0.5 pr-1 pl-2.5 text-xs text-muted-foreground"
                        >
                            {chip.label}
                            <button
                                type="button"
                                onClick={chip.onLepas}
                                aria-label={`Lepas saring ${chip.label}`}
                                className="touch-target flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden"
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}

                    <button
                        type="button"
                        onClick={onBatalSaring}
                        className="touch-target flex items-center gap-1 rounded-full px-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <RotateCcw className="size-3" />
                        Batal Saring
                    </button>
                </div>
            )}
        </div>
    );
}

export default KatalogToolbar;
