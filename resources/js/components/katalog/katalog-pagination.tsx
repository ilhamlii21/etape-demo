import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface KatalogPaginationProps {
    total: number;
    perHalaman: number;
    halamanSekarang: number;
    halamanTerakhir: number;
    onPindahHalaman: (halaman: number) => void;
    onUbahPerHalaman: (jumlah: number) => void;
}

const PILIHAN_PER_HALAMAN = [12, 24, 48] as const;

/**
 * Susun nomor halaman yang ditampilkan: selalu menyertakan halaman pertama,
 * terakhir, dan sekitar halaman aktif, dengan penanda `jeda` di antara
 * lompatan.
 */
export function rentangHalaman(
    sekarang: number,
    terakhir: number,
): (number | 'jeda')[] {
    if (terakhir <= 7) {
        return Array.from({ length: terakhir }, (_, i) => i + 1);
    }

    const dipilih = new Set([
        1,
        terakhir,
        sekarang - 1,
        sekarang,
        sekarang + 1,
    ]);
    const urut = [...dipilih]
        .filter((n) => n >= 1 && n <= terakhir)
        .sort((a, b) => a - b);

    return urut.flatMap((n, i) =>
        i > 0 && n - urut[i - 1] > 1 ? ['jeda' as const, n] : [n],
    );
}

function TombolHalaman({
    aktif,
    onClick,
    children,
    label,
}: {
    aktif?: boolean;
    onClick: () => void;
    children: ReactNode;
    label: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            aria-current={aktif ? 'page' : undefined}
            className={cn(
                'touch-target flex min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-medium tabular-nums transition-colors duration-150',
                aktif
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border/70 bg-card text-foreground hover:bg-muted',
            )}
        >
            {children}
        </button>
    );
}

/**
 * Paginasi katalog: ringkasan rentang baris, pemilih halaman, dan pengatur
 * jumlah baris per halaman. Nomor halaman dan jumlah per halaman ikut
 * tercatat di URL (KAMUS_KOSAKATA.md Bab 16).
 */
export function KatalogPagination({
    total,
    perHalaman,
    halamanSekarang,
    halamanTerakhir,
    onPindahHalaman,
    onUbahPerHalaman,
}: KatalogPaginationProps) {
    const awal = total === 0 ? 0 : (halamanSekarang - 1) * perHalaman + 1;
    const akhir = Math.min(halamanSekarang * perHalaman, total);

    return (
        <nav
            aria-label="Navigasi halaman katalog"
            className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
            <p className="text-xs text-muted-foreground tabular-nums">
                Menampilkan {awal}–{akhir} dari {total} Produk Katalog
            </p>

            <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                    {halamanSekarang > 1 && (
                        <TombolHalaman
                            onClick={() => onPindahHalaman(halamanSekarang - 1)}
                            label="Halaman sebelumnya"
                        >
                            <ChevronLeft className="size-3.5" />
                        </TombolHalaman>
                    )}

                    {rentangHalaman(halamanSekarang, halamanTerakhir).map(
                        (nomor, i) =>
                            nomor === 'jeda' ? (
                                <span
                                    key={`jeda-${i}`}
                                    className="px-1 text-xs text-muted-foreground"
                                    aria-hidden="true"
                                >
                                    …
                                </span>
                            ) : (
                                <TombolHalaman
                                    key={nomor}
                                    aktif={nomor === halamanSekarang}
                                    onClick={() => onPindahHalaman(nomor)}
                                    label={`Halaman ${nomor}`}
                                >
                                    {nomor}
                                </TombolHalaman>
                            ),
                    )}

                    {halamanSekarang < halamanTerakhir && (
                        <TombolHalaman
                            onClick={() => onPindahHalaman(halamanSekarang + 1)}
                            label="Halaman berikutnya"
                        >
                            <ChevronRight className="size-3.5" />
                        </TombolHalaman>
                    )}
                </div>

                <div
                    role="group"
                    aria-label="Jumlah baris per halaman"
                    className="flex items-center gap-1 rounded-lg border border-border/70 bg-card p-0.5"
                >
                    {PILIHAN_PER_HALAMAN.map((jumlah) => (
                        <button
                            key={jumlah}
                            type="button"
                            aria-pressed={perHalaman === jumlah}
                            onClick={() => onUbahPerHalaman(jumlah)}
                            className={cn(
                                'touch-target flex min-w-9 items-center justify-center rounded-md px-2 text-xs font-medium tabular-nums transition-colors duration-150',
                                perHalaman === jumlah
                                    ? 'bg-muted text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {jumlah}
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
}

export default KatalogPagination;
