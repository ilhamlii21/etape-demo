import { describe, expect, it } from 'vitest';
import { formatBerat } from '@/lib/format-berat';

describe('formatBerat', () => {
    it('memformat angka di bawah 1000 ke satuan Kg', () => {
        expect(formatBerat(0)).toBe('0 Kg');
        expect(formatBerat(50)).toBe('50 Kg');
        expect(formatBerat(800)).toBe('800 Kg');
        expect(formatBerat(999)).toBe('999 Kg');
    });

    it('memformat batas 1000 tepat ke satuan Ton tanpa desimal berlebih', () => {
        expect(formatBerat(1000)).toBe('1 Ton');
        expect(formatBerat(2000)).toBe('2 Ton');
    });

    it('memformat angka di atas 1000 dengan satu desimal koma bila ada pecahan', () => {
        expect(formatBerat(1500)).toBe('1,5 Ton');
        expect(formatBerat(452800)).toBe('452,8 Ton');
        expect(formatBerat(12500)).toBe('12,5 Ton');
    });

    it('memformat angka besar dengan pemisah ribuan titik', () => {
        expect(formatBerat(1250000)).toBe('1.250 Ton');
        expect(formatBerat(1250500)).toBe('1.250,5 Ton');
    });

    it('menangani input tidak valid atau negatif dengan aman', () => {
        expect(formatBerat(-50)).toBe('0 Kg');
        expect(formatBerat(Number.NaN)).toBe('0 Kg');
    });
});
