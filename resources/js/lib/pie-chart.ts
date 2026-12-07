/**
 * Utilitas pembuatan dan perhitungan diagram lingkaran (Pie Chart) murni inline SVG.
 * Mematuhi docs/DESIGN.md Bab 11 (Zero Heavy Visualization Dependencies).
 */

export const WARNA_PIE_10: readonly string[] = [
    '#16a34a', // 1: Hijau Botani (Primary Pertanian Banyumas)
    '#0284c7', // 2: Biru Langit / Sungai
    '#d97706', // 3: Kuning Emas / Padi
    '#0d9488', // 4: Toska / Mint
    '#8b5cf6', // 5: Violet / Flora
    '#ea580c', // 6: Terakota / Oranye
    '#06b6d4', // 7: Sian / Air
    '#e11d48', // 8: Mawar / Buah
    '#84cc16', // 9: Limau / Tunas Muda
    '#6366f1', // 10: Indigo
] as const;

/** Warna irisan 'Lainnya' selalu abu-abu netral */
export const WARNA_LAINNYA = '#64748b';

export interface ItemPieInput {
    id: string;
    label: string;
    nilai: number;
    warna?: string;
}

export interface HitungIrisanOptions {
    cx?: number;
    cy?: number;
    radius?: number;
}

export interface IrisanPie {
    id: string;
    label: string;
    nilai: number;
    persen: number; // 0..100
    sudutMulai: number; // Radian
    sudutSelesai: number; // Radian
    path: string; // SVG path d
    warna: string;
    isLingkaranPenuh: boolean;
}

function formatAngka(n: number): string {
    return Number(n.toFixed(4)).toString();
}

/**
 * Menghitung irisan pie chart SVG dari daftar item dan nilai sisa 'Lainnya'.
 *
 * Mengembalikan array irisan dengan path busur SVG, sudut awal & akhir, serta warna.
 */
export function hitungIrisan(
    items: ItemPieInput[],
    lainnyaNilai: number = 0,
    options: HitungIrisanOptions = {},
): IrisanPie[] {
    const cx = options.cx ?? 120;
    const cy = options.cy ?? 120;
    const radius = options.radius ?? 100;

    // Bersihkan item dari nilai negatif / non-finite
    const listValid: Array<{
        id: string;
        label: string;
        nilai: number;
        warna?: string;
        isLainnya?: boolean;
    }> = [];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const val = Number.isFinite(item.nilai) ? Math.max(0, item.nilai) : 0;

        if (val > 0) {
            listValid.push({
                id: item.id,
                label: item.label,
                nilai: val,
                warna: item.warna ?? WARNA_PIE_10[i % WARNA_PIE_10.length],
            });
        }
    }

    const valLainnya = Number.isFinite(lainnyaNilai)
        ? Math.max(0, lainnyaNilai)
        : 0;

    if (valLainnya > 0) {
        listValid.push({
            id: 'lainnya',
            label: 'Lainnya',
            nilai: valLainnya,
            warna: WARNA_LAINNYA,
            isLainnya: true,
        });
    }

    const totalNilai = listValid.reduce((acc, curr) => acc + curr.nilai, 0);

    // Kasus 1: Total 0 -> tidak ada irisan sama sekali (bukan NaN)
    if (totalNilai <= 0 || listValid.length === 0) {
        return [];
    }

    // Kasus 2: Tepat satu irisan 100% -> lingkaran penuh tidak bisa digambar dengan satu path 'A'
    if (listValid.length === 1) {
        const tunggal = listValid[0];
        const sudutMulai = -Math.PI / 2;
        const sudutSelesai = (3 * Math.PI) / 2;

        return [
            {
                id: tunggal.id,
                label: tunggal.label,
                nilai: tunggal.nilai,
                persen: 100,
                sudutMulai,
                sudutSelesai,
                // Path dua setengah lingkaran jika pemanggil merender path langsung
                path: `M ${cx} ${formatAngka(cy - radius)} A ${radius} ${radius} 0 1 1 ${cx} ${formatAngka(cy + radius)} A ${radius} ${radius} 0 1 1 ${cx} ${formatAngka(cy - radius)} Z`,
                warna: tunggal.warna ?? WARNA_PIE_10[0],
                isLingkaranPenuh: true,
            },
        ];
    }

    // Kasus 3: Multi irisan
    const hasil: IrisanPie[] = [];
    let sudutAkumulasi = -Math.PI / 2; // Mulai dari jam 12 (-90 derajat)

    for (let i = 0; i < listValid.length; i++) {
        const item = listValid[i];
        const rasio = item.nilai / totalNilai;
        const persen = (item.nilai / totalNilai) * 100;
        const selisihSudut = rasio * 2 * Math.PI;

        const sudutMulai = sudutAkumulasi;
        const sudutSelesai = sudutAkumulasi + selisihSudut;
        sudutAkumulasi = sudutSelesai;

        const x1 = cx + radius * Math.cos(sudutMulai);
        const y1 = cy + radius * Math.sin(sudutMulai);
        const x2 = cx + radius * Math.cos(sudutSelesai);
        const y2 = cy + radius * Math.sin(sudutSelesai);

        const largeArcFlag = selisihSudut > Math.PI ? 1 : 0;

        const path = `M ${cx} ${cy} L ${formatAngka(x1)} ${formatAngka(y1)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${formatAngka(x2)} ${formatAngka(y2)} Z`;

        hasil.push({
            id: item.id,
            label: item.label,
            nilai: item.nilai,
            persen,
            sudutMulai,
            sudutSelesai,
            path,
            warna: item.warna ?? WARNA_PIE_10[i % WARNA_PIE_10.length],
            isLingkaranPenuh: false,
        });
    }

    return hasil;
}
