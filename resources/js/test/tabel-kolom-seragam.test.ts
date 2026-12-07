import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Lebar kolom baku tabel data: identitas, entitas induk, agregat pertama,
 * angka pendek, agregat kedua, lalu kolom Aksi.
 */
const LEBAR_BAKU = ['28%', '22%', '20%', '12%', '18%', '100px'];

const HALAMAN = [
    'resources/js/pages/bidang/index.tsx',
    'resources/js/pages/sub-bidang/index.tsx',
    'resources/js/pages/kategori-produk/index.tsx',
    'resources/js/pages/dashboard/JenisProdukPage.tsx',
    'resources/js/pages/dashboard/ChapterPasarPage.tsx',
    'resources/js/pages/dashboard/KecamatanPage.tsx',
    'resources/js/pages/dashboard/LahanPage.tsx',
    'resources/js/pages/dashboard/PesananPage.tsx',
];

const lebarKolom = (berkas: string): string[] =>
    [
        ...readFileSync(resolve(process.cwd(), berkas), 'utf8').matchAll(
            /width:\s*'([^']+)'/g,
        ),
    ].map((cocok) => cocok[1]);

describe('lebar kolom tabel data seragam', () => {
    it.each(HALAMAN)('%s memakai lebar baku', (berkas) => {
        expect(lebarKolom(berkas)).toEqual(LEBAR_BAKU);
    });

    it('jumlah persen kolom data tepat 100 dan kolom Aksi tetap 100px', () => {
        for (const berkas of HALAMAN) {
            const lebar = lebarKolom(berkas);
            const persen = lebar
                .slice(0, -1)
                .map((nilai) => Number.parseInt(nilai, 10));

            expect(persen.reduce((total, nilai) => total + nilai, 0)).toBe(100);
            expect(lebar.at(-1)).toBe('100px');
        }
    });
});

describe('ikon tabel data Sub Bidang', () => {
    it('hanya memakai ikon kolom identitas dan kolom Aksi', () => {
        const sumber = readFileSync(
            resolve(process.cwd(), 'resources/js/pages/sub-bidang/index.tsx'),
            'utf8',
        );
        const awal = sumber.indexOf('const columns: TableColumn<SubBidang>[]');
        const akhir = sumber.indexOf('const itemsPerPage');
        const blokKolom = sumber.slice(awal, akhir);

        expect(blokKolom).not.toBe('');
        expect(
            [
                ...blokKolom.matchAll(
                    /<(FolderTree|Library|Tags|Package|Calendar|Eye|Edit2|Trash2)\b/g,
                ),
            ].map((cocok) => cocok[1]),
        ).toEqual(['FolderTree', 'Eye', 'Edit2', 'Trash2']);
    });
});

describe('ikon tabel data Kategori Produk', () => {
    it('hanya memakai ikon kolom identitas dan kolom Aksi', () => {
        const sumber = readFileSync(
            resolve(
                process.cwd(),
                'resources/js/pages/kategori-produk/index.tsx',
            ),
            'utf8',
        );
        const awal = sumber.indexOf(
            'const columns: TableColumn<KategoriProduk>[]',
        );
        const akhir = sumber.indexOf('const itemsPerPage');
        const blokKolom = sumber.slice(awal, akhir);

        expect(blokKolom).not.toBe('');
        expect(
            [
                ...blokKolom.matchAll(
                    /<(Tags|FolderTree|Library|Sprout|Layers|Package|Calendar|Eye|Edit2|Trash2)\b/g,
                ),
            ].map((cocok) => cocok[1]),
        ).toEqual(['Tags', 'Eye', 'Edit2', 'Trash2']);
    });
});
