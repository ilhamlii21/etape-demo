import { router } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { PARAM_BULAN, PARAM_TAHUN } from '@/constants/params';
import { index as statistikIndex } from '@/routes/statistik';

export const DAFTAR_BULAN_BAKU = [
    { no: 1, label: 'Jan' },
    { no: 2, label: 'Feb' },
    { no: 3, label: 'Mar' },
    { no: 4, label: 'Apr' },
    { no: 5, label: 'Mei' },
    { no: 6, label: 'Jun' },
    { no: 7, label: 'Jul' },
    { no: 8, label: 'Ags' },
    { no: 9, label: 'Sep' },
    { no: 10, label: 'Okt' },
    { no: 11, label: 'Nov' },
    { no: 12, label: 'Des' },
] as const;

interface PemilihPeriodeProps {
    tahun: number;
    bulan: number;
    tahunTersedia: number[];
    className?: string;
}

/**
 * Pemilih periode (Tahun & Bulan) untuk menyaring data statistik publik.
 * Mematuhi docs/KAMUS_KOSAKATA.md Bab 9.3 (singkatan bulan baku), Bab 12 (tanpa teks 'Memuat...'),
 * dan Bab 16 (parameter URL baku tanpa menuliskan nilai bawaan/default).
 */
export function PemilihPeriode({
    tahun,
    bulan,
    tahunTersedia,
    className = '',
}: PemilihPeriodeProps) {
    const [isMemuat, setIsMemuat] = useState(false);

    const defaultTahun = new Date().getFullYear();
    const defaultBulan = new Date().getMonth() + 1;

    // Pastikan daftar tahun valid dan memuat tahun aktif
    const listTahun =
        tahunTersedia && tahunTersedia.length > 0
            ? tahunTersedia
            : [tahun || defaultTahun];

    const navigasiPeriode = (targetTahun: number, targetBulan: number) => {
        const query: Record<string, number> = {};

        if (targetTahun !== defaultTahun) {
            query[PARAM_TAHUN] = targetTahun;
        }

        if (targetBulan !== defaultBulan) {
            query[PARAM_BULAN] = targetBulan;
        }

        router.get(statistikIndex.url(), query, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
            only: ['jenisProdukTeratas', 'ringkasan', 'filters'],
            onStart: () => setIsMemuat(true),
            onFinish: () => setIsMemuat(false),
        });
    };

    return (
        <div
            data-testid="pemilih-periode"
            className={`flex flex-wrap items-center gap-3 ${className}`}
        >
            {/* Pemilih Bulan */}
            <div className="flex items-center gap-1.5">
                <label
                    htmlFor="select-bulan"
                    className="text-xs font-semibold text-muted-foreground"
                >
                    Bulan
                </label>
                <select
                    id="select-bulan"
                    aria-label="Pilih Bulan"
                    value={bulan}
                    onChange={(e) =>
                        navigasiPeriode(tahun, parseInt(e.target.value, 10))
                    }
                    className="h-8 rounded-md border border-border/80 bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                    {DAFTAR_BULAN_BAKU.map((b) => (
                        <option key={b.no} value={b.no}>
                            {b.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Pemilih Tahun */}
            <div className="flex items-center gap-1.5">
                <label
                    htmlFor="select-tahun"
                    className="text-xs font-semibold text-muted-foreground"
                >
                    Tahun
                </label>
                <select
                    id="select-tahun"
                    aria-label="Pilih Tahun"
                    value={tahun}
                    onChange={(e) =>
                        navigasiPeriode(parseInt(e.target.value, 10), bulan)
                    }
                    className="h-8 rounded-md border border-border/80 bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                    {listTahun.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
            </div>

            {/* Indikator Memuat tanpa teks (DESIGN.md / KAMUS_KOSAKATA.md Bab 12) */}
            {isMemuat && (
                <div
                    data-testid="indikator-memuat-periode"
                    className="flex size-6 items-center justify-center text-primary"
                    aria-hidden="true"
                >
                    <Loader2 className="size-4 animate-spin" />
                </div>
            )}
        </div>
    );
}
