import { describe, expect, it } from 'vitest';
import { hitungIrisan, WARNA_LAINNYA, WARNA_PIE_10 } from '@/lib/pie-chart';
import type { ItemPieInput } from '@/lib/pie-chart';

describe('hitungIrisan (utilitas pie chart SVG)', () => {
    it('mengembalikan array kosong jika total nilai 0 atau input kosong tanpa menghasilkan NaN', () => {
        expect(hitungIrisan([])).toEqual([]);
        expect(
            hitungIrisan([
                { id: '1', label: 'Padi', nilai: 0 },
                { id: '2', label: 'Jagung', nilai: 0 },
            ]),
        ).toEqual([]);
        expect(hitungIrisan([], 0)).toEqual([]);

        // Tidak boleh ada NaN
        const hasil = hitungIrisan([{ id: '1', label: 'Padi', nilai: 0 }], 0);
        expect(hasil).toHaveLength(0);
    });

    it('menangani kasus satu irisan 100% dengan isLingkaranPenuh=true', () => {
        const items: ItemPieInput[] = [
            { id: '1', label: 'Padi Pandan Wangi', nilai: 5000 },
        ];

        const hasil = hitungIrisan(items, 0);

        expect(hasil).toHaveLength(1);
        expect(hasil[0].id).toBe('1');
        expect(hasil[0].persen).toBe(100);
        expect(hasil[0].isLingkaranPenuh).toBe(true);
        expect(hasil[0].warna).toBe(WARNA_PIE_10[0]);
        expect(hasil[0].path).not.toContain('NaN');
    });

    it('menjumlahkan seluruh persen irisan mendekati 100 dengan toleransi pembulatan', () => {
        const items: ItemPieInput[] = [
            { id: '1', label: 'Padi', nilai: 3000 },
            { id: '2', label: 'Jagung', nilai: 1500 },
            { id: '3', label: 'Kedelai', nilai: 500 },
        ];

        const hasil = hitungIrisan(items, 0);

        expect(hasil).toHaveLength(3);
        const totalPersen = hasil.reduce((acc, curr) => acc + curr.persen, 0);
        expect(totalPersen).toBeCloseTo(100, 2);
    });

    it('membuat path yang valid dan tidak rusak untuk irisan sangat kecil (< 1%)', () => {
        const items: ItemPieInput[] = [
            { id: '1', label: 'Padi', nilai: 99990 },
            { id: '2', label: 'Cabai Rawit Mikro', nilai: 10 }, // 0.01%
        ];

        const hasil = hitungIrisan(items, 0);

        expect(hasil).toHaveLength(2);
        const irisanKecil = hasil[1];
        expect(irisanKecil.persen).toBeLessThan(1);
        expect(irisanKecil.persen).toBeGreaterThan(0);
        expect(irisanKecil.path).toMatch(
            /^M \d+ \d+ L [\d.-]+ [\d.-]+ A \d+ \d+ 0 0 1 [\d.-]+ [\d.-]+ Z$/,
        );
        expect(irisanKecil.path).not.toContain('NaN');
        expect(irisanKecil.isLingkaranPenuh).toBe(false);
    });

    it('menempatkan irisan Lainnya selalu pada posisi terakhir dengan warna abu-abu netral', () => {
        const items: ItemPieInput[] = [
            { id: '1', label: 'Padi', nilai: 500 },
            { id: '2', label: 'Jagung', nilai: 300 },
        ];

        const hasil = hitungIrisan(items, 200);

        expect(hasil).toHaveLength(3);
        const irisanTerakhir = hasil[hasil.length - 1];
        expect(irisanTerakhir.id).toBe('lainnya');
        expect(irisanTerakhir.label).toBe('Lainnya');
        expect(irisanTerakhir.nilai).toBe(200);
        expect(irisanTerakhir.warna).toBe(WARNA_LAINNYA);

        const totalPersen = hasil.reduce((acc, curr) => acc + curr.persen, 0);
        expect(totalPersen).toBeCloseTo(100, 2);
    });
});
