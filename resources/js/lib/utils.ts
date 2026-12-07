import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import type React from 'react';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/**
 * URL foto profil dengan penanda versi. `FotoService` selalu menulis ke jalur
 * yang sama (`profil/{id}/foto.webp`), jadi `updated_at` dipakai agar peramban
 * tidak menampilkan foto lama dari cache.
 */
export function fotoProfilUrl(
    user?: {
        foto_url?: string | null;
        updated_at?: string | null;
    } | null,
): string | null {
    if (!user?.foto_url) {
        return null;
    }

    if (!user.updated_at) {
        return user.foto_url;
    }

    const pemisah = user.foto_url.includes('?') ? '&' : '?';

    return `${user.foto_url}${pemisah}v=${encodeURIComponent(user.updated_at)}`;
}

/**
 * Format nama kecamatan agar tidak berulang (contoh: "Kec. Kecamatan Ajibarang" -> "Kec. Ajibarang")
 */
export function formatKecamatan(name?: string | null): string {
    if (!name) {
        return '-';
    }

    if (name.startsWith('Kab.') || name.startsWith('Chapter ')) {
        return name;
    }

    const cleaned = name.replace(/^(?:(?:Kecamatan|Kec\.?)\s+)+/i, '').trim();

    return `Kec. ${cleaned}`;
}

/**
 * Bersihkan awalan kata "Kecamatan" untuk chip/pil ringkas
 */
export function cleanKecamatan(name?: string | null): string {
    if (!name) {
        return '-';
    }

    return name.replace(/^(?:(?:Kecamatan|Kec\.?)\s+)+/i, '').trim();
}

/**
 * Format pasangan metrik luas dan stok seragam per Bab 8.C DESIGN.md (contoh: "6.000 m² • 12 Ton")
 */
export function formatMetricPair(
    m2?: number | string | null,
    ton?: number | string | null,
): string {
    const m2Num =
        typeof m2 === 'string' ? m2.replace(/[^\d.,]/g, '').trim() : m2;
    const tonNum =
        typeof ton === 'string' ? ton.replace(/[^\d.,]/g, '').trim() : ton;

    const m2Val =
        m2Num !== undefined && m2Num !== null && m2Num !== ''
            ? `${typeof m2Num === 'number' ? m2Num.toLocaleString('id-ID') : m2Num} m²`
            : '0 m²';
    const tonVal =
        tonNum !== undefined && tonNum !== null && tonNum !== ''
            ? `${tonNum} Ton`
            : '0 Ton';

    return `${m2Val} • ${tonVal}`;
}

/**
 * Format angka stok ke satuan Ton (>= 1000) atau Kg, dengan `Batang` untuk
 * jumlah bibit pohon (KAMUS_KOSAKATA.md Bab 9).
 */
export function formatStok(
    stok: number,
    satuan: 'berat' | 'batang' = 'berat',
): string {
    if (satuan === 'batang') {
        return `${stok.toLocaleString('id-ID')} Batang`;
    }

    if (stok >= 1000) {
        const ton = (stok / 1000).toLocaleString('id-ID', {
            minimumFractionDigits: stok % 1000 === 0 ? 0 : 1,
            maximumFractionDigits: 1,
        });

        return `${ton} Ton`;
    }

    return `${stok.toLocaleString('id-ID')} Kg`;
}

/**
 * Jamin baris target deep-link tetap ada di daftar setelah seluruh penyaring.
 *
 * Parameter `id` adalah penunjuk otoritatif (kamus bab 16): penyaring tab,
 * pemilih induk, maupun kata kunci pencarian tidak boleh menghapusnya dari
 * daftar. Tanpa jaminan ini, tautan ke entitas berstatus `ditolak` akan
 * mendarat di tab `Perlu Verifikasi` yang kosong.
 *
 * Baris target ditaruh di depan agar tabel cukup menampilkan halaman pertama,
 * bukan melompat jauh ke halaman terakhir demi menyorotnya.
 */
export function withFocusRow<T extends { id: string }>(
    source: T[],
    list: T[],
    focusId?: string | null,
): T[] {
    if (!focusId || list.some((item) => item.id === focusId)) {
        return list;
    }

    const target = source.find((item) => item.id === focusId);

    return target ? [target, ...list] : list;
}

/**
 * Utilitas ekspor data CSV murni tanpa dependensi eksternal (Bab 11 DESIGN.md).
 */
export function exportToCsv(
    filename: string,
    headers: string[],
    rows: (string | number | undefined | null)[][],
): void {
    const formatCell = (val: string | number | undefined | null): string => {
        const str = val === undefined || val === null ? '' : String(val);

        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }

        return str;
    };

    const csvContent =
        'data:text/csv;charset=utf-8,\uFEFF' +
        [
            headers.map(formatCell).join(','),
            ...rows.map((row) => row.map(formatCell).join(',')),
        ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
        'download',
        `${filename}-${new Date().toISOString().split('T')[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export interface ProgressColorTokens {
    stage: 'ready' | 'approaching' | 'growing' | 'sprouting';
    color: string;
    badgeStyle: React.CSSProperties;
    textStyle: React.CSSProperties;
    dotStyle: React.CSSProperties;
    badgeClass: string;
    textClass: string;
    dotClass: string;
    barGradientClass: string;
}

interface ColorStop {
    at: number;
    rgb: [number, number, number];
}

function sampleColorStops(
    stops: ColorStop[],
    t: number,
): [number, number, number] {
    const clampedT = Math.max(0, Math.min(1, t));

    for (let i = 0; i < stops.length - 1; i++) {
        if (clampedT <= stops[i + 1].at) {
            const range = stops[i + 1].at - stops[i].at;
            const localT = range > 0 ? (clampedT - stops[i].at) / range : 0;

            return [
                Math.round(
                    stops[i].rgb[0] +
                        (stops[i + 1].rgb[0] - stops[i].rgb[0]) * localT,
                ),
                Math.round(
                    stops[i].rgb[1] +
                        (stops[i + 1].rgb[1] - stops[i].rgb[1]) * localT,
                ),
                Math.round(
                    stops[i].rgb[2] +
                        (stops[i + 1].rgb[2] - stops[i].rgb[2]) * localT,
                ),
            ];
        }
    }

    return stops[stops.length - 1].rgb;
}

const CROP_COLOR_STOPS_LIGHT: ColorStop[] = [
    { at: 0.0, rgb: [112, 116, 110] }, // Stone (0% evolusi)
    { at: 0.25, rgb: [78, 122, 88] }, // Sage (~53% progres)
    { at: 0.65, rgb: [46, 125, 78] }, // Foliage (~82% progres)
    { at: 1.0, rgb: [16, 128, 67] }, // Luminous Emerald (100% siap panen)
];

const CROP_COLOR_STOPS_DARK: ColorStop[] = [
    { at: 0.0, rgb: [161, 161, 170] }, // Zinc Neutral
    { at: 0.25, rgb: [120, 170, 140] }, // Sage
    { at: 0.65, rgb: [46, 180, 98] }, // Foliage
    { at: 1.0, rgb: [34, 197, 94] }, // Natural Emerald
];

/**
 * Menghitung token warna dan status progres panen persis selaras dengan bar gradasi kontinu (DESIGN.md Bab 7.C).
 *
 * Model: Continuous Exponential Power Curve (p^2.2):
 * - 0% - 50%: Sangat tenang, perbedaan kontras rendah (Warm Botanical Stone perlahan menyentuh Muted Sage)
 * - 50% - 75%: Transisi bertahap menuju hijau daun muda
 * - 75% - 100%: Akselerasi eksponensial kroma hijau pekat hingga Luminous Emerald
 */
export function getProgressColorTokens(
    prog: number,
    countdown?: string | number | null,
): ProgressColorTokens {
    const isReady =
        prog >= 100 ||
        countdown === 'Siap Panen' ||
        countdown === 'Siap' ||
        countdown === 0 ||
        (typeof countdown === 'string' ? /H-?0\b/i.test(countdown) : false);

    const clamped = isReady ? 100 : Math.min(100, Math.max(0, prog));
    const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');

    // Kurva eksponensial p^2.2: perubahan 0-70% landai (~45% delta), 70-100% melesat tajam
    const norm = clamped / 100;
    const t = isReady ? 1 : Math.pow(norm, 2.2);

    const stops = isDark ? CROP_COLOR_STOPS_DARK : CROP_COLOR_STOPS_LIGHT;
    const [r, g, b] = sampleColorStops(stops, t);

    const color = `rgb(${r}, ${g}, ${b})`;
    const bg = isDark
        ? `rgba(${r}, ${g}, ${b}, 0.20)`
        : `rgba(${r}, ${g}, ${b}, 0.12)`;
    const border = isDark
        ? `rgba(${r}, ${g}, ${b}, 0.45)`
        : `rgba(${r}, ${g}, ${b}, 0.35)`;

    const stage: ProgressColorTokens['stage'] =
        clamped >= 100
            ? 'ready'
            : clamped >= 75
              ? 'approaching'
              : clamped >= 50
                ? 'growing'
                : 'sprouting';

    return {
        stage,
        color,
        badgeStyle: {
            color,
            backgroundColor: bg,
            borderColor: border,
        },
        textStyle: {
            color,
        },
        dotStyle: {
            backgroundColor: color,
        },
        badgeClass: 'border',
        textClass: '',
        dotClass: '',
        barGradientClass: 'progress-bar-continuous',
    };
}

/**
 * Menghitung token warna khusus radar horizon 14 hari dengan kurva eksponensial (DESIGN.md Bab 7.C).
 *
 * Model: Continuous Exponential Power Curve ((14 - daysLeft)/14)^2.2:
 * - H+14 s.d. H+8: Perbedaan kontras sangat tipis dan tenang (Warm Botanical Stone -> Muted Sage)
 * - H+7 s.d. H+4: Transisi kroma daun mulai tegas
 * - H+3 s.d. H+0: Akselerasi eksponensial menuju kematangan penuh Luminous Emerald
 */
export function getHorizonColorTokens(
    daysLeft?: number | null,
): ProgressColorTokens {
    const days = Math.max(0, daysLeft ?? 0);
    const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');

    // Kurva eksponensial waktu mendekati panen (14 hari)
    const norm = Math.max(0, Math.min(1, (14 - days) / 14));
    const t = days === 0 ? 1 : Math.pow(norm, 2.2);

    const stops = isDark ? CROP_COLOR_STOPS_DARK : CROP_COLOR_STOPS_LIGHT;
    const [r, g, b] = sampleColorStops(stops, t);

    const color = `rgb(${r}, ${g}, ${b})`;
    const bg = isDark
        ? `rgba(${r}, ${g}, ${b}, 0.20)`
        : `rgba(${r}, ${g}, ${b}, 0.12)`;
    const border = isDark
        ? `rgba(${r}, ${g}, ${b}, 0.45)`
        : `rgba(${r}, ${g}, ${b}, 0.35)`;

    const stage: ProgressColorTokens['stage'] =
        days <= 2
            ? 'ready'
            : days <= 5
              ? 'approaching'
              : days <= 9
                ? 'growing'
                : 'sprouting';

    return {
        stage,
        color,
        badgeStyle: {
            color,
            backgroundColor: bg,
            borderColor: border,
        },
        textStyle: {
            color,
        },
        dotStyle: {
            backgroundColor: color,
        },
        badgeClass: 'border',
        textClass: '',
        dotClass: '',
        barGradientClass: 'progress-bar-continuous',
    };
}
