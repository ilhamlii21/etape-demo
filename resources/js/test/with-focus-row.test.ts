import { describe, expect, it } from 'vitest';
import { withFocusRow } from '@/lib/utils';

interface Baris {
    id: string;
    nama: string;
}

const semua: Baris[] = [
    { id: 'a', nama: 'Alfa' },
    { id: 'b', nama: 'Beta' },
    { id: 'c', nama: 'Gama' },
];

describe('withFocusRow', () => {
    it('mengembalikan daftar apa adanya bila tanpa target', () => {
        expect(withFocusRow(semua, [semua[1]], null)).toEqual([semua[1]]);
    });

    it('tidak menggandakan baris yang sudah lolos penyaring', () => {
        const hasil = withFocusRow(semua, [semua[0], semua[1]], 'a');

        expect(hasil).toEqual([semua[0], semua[1]]);
    });

    it('mengembalikan baris target ke depan daftar bila penyaring membuangnya', () => {
        const hasil = withFocusRow(semua, [semua[2]], 'a');

        expect(hasil.map((b) => b.id)).toEqual(['a', 'c']);
    });

    it('mengabaikan target yang tidak ada di data sumber', () => {
        const hasil = withFocusRow(semua, [semua[2]], 'zz');

        expect(hasil).toEqual([semua[2]]);
    });
});
