import { describe, expect, it } from 'vitest';
import { rentangHalaman } from '@/components/katalog/katalog-pagination';
import { STATUS_STOK } from '@/constants/statuses';
import {
    formatHitungMundurPanen,
    formatTanggalPanenTerdekat,
    getGambarProduk,
    satuanStokProduk,
    statusStokProduk,
} from '@/lib/katalog';
import type { ProdukKatalog } from '@/types/dashboard';

/** Bangun baris katalog minimal dengan kolom yang dibutuhkan helper. */
function produk(
    namaJenis: string,
    tipe: 'tanaman' | 'bibit_pohon',
    stok: number,
): ProdukKatalog {
    return {
        id: 'p-1',
        jenis_id: 'j-1',
        stok,
        harga: 0,
        jenis_produk: {
            id: 'j-1',
            kategori_produk_id: 'k-1',
            nama_jenis: namaJenis,
            type: tipe,
        } as ProdukKatalog['jenis_produk'],
    };
}

describe('getGambarProduk', () => {
    it('mencocokkan kata kunci nama jenis tanpa peduli huruf besar-kecil', () => {
        expect(getGambarProduk('PADI Ciherang')).toContain('product-beras');
        expect(getGambarProduk('Cabai Rawit Merah')).toContain('product-cabai');
    });

    it('mengembalikan null alih-alih foto produk lain saat tidak dikenali', () => {
        // Foto beras untuk Kopi Arabika adalah salah saji di etalase resmi.
        expect(getGambarProduk('Kopi Arabika')).toBeNull();
        expect(getGambarProduk('Alpukat')).toBeNull();
        expect(getGambarProduk(undefined)).toBeNull();
    });
});

describe('satuanStokProduk', () => {
    it('memakai satuan Batang hanya untuk Jenis Bibit Pohon', () => {
        expect(satuanStokProduk(produk('Alpukat', 'bibit_pohon', 10))).toBe(
            'batang',
        );
        expect(satuanStokProduk(produk('Padi', 'tanaman', 10))).toBe('berat');
    });
});

describe('statusStokProduk', () => {
    it('menurunkan Tersedia atau Habis dari jumlah stok (kamus bab 5.3)', () => {
        expect(statusStokProduk(1)).toBe(STATUS_STOK.TERSEDIA);
        expect(statusStokProduk(0)).toBe(STATUS_STOK.HABIS);
    });
});

describe('rentangHalaman', () => {
    it('menampilkan seluruh nomor saat halaman sedikit', () => {
        expect(rentangHalaman(1, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it('meringkas lompatan jauh dengan penanda jeda', () => {
        expect(rentangHalaman(10, 20)).toEqual([
            1,
            'jeda',
            9,
            10,
            11,
            'jeda',
            20,
        ]);
    });

    it('tetap menyertakan halaman pertama dan terakhir di ujung rentang', () => {
        expect(rentangHalaman(1, 20)).toEqual([1, 2, 'jeda', 20]);
        expect(rentangHalaman(20, 20)).toEqual([1, 'jeda', 19, 20]);
    });
});

describe('formatTanggalPanenTerdekat', () => {
    it('memformat tanggal ISO ke format baku Indonesia dengan singkatan bulan 3 huruf', () => {
        expect(formatTanggalPanenTerdekat('2026-12-03')).toBe('3 Des 2026');
        expect(formatTanggalPanenTerdekat('2026-08-05')).toBe('5 Ags 2026');
        expect(formatTanggalPanenTerdekat('2026-05-18')).toBe('18 Mei 2026');
    });

    it('mengembalikan string asli bila format tanggal tidak valid', () => {
        expect(formatTanggalPanenTerdekat('tidak-valid')).toBe('tidak-valid');
    });
});

describe('formatHitungMundurPanen', () => {
    it('menampilkan H-N untuk sisa hari positif dan Hari Ini untuk nol atau negatif', () => {
        expect(formatHitungMundurPanen(7)).toBe('H-7');
        expect(formatHitungMundurPanen(0)).toBe('Hari Ini');
        expect(formatHitungMundurPanen(-2)).toBe('Hari Ini');
    });
});
