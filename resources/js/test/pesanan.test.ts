import { describe, expect, it } from 'vitest';
import {
    clampJumlahTerhadapStok,
    hitungRingkasanPesanan,
} from '@/components/dashboard/forms/pesanan-drawer';
import type { OrderItemRow } from '@/components/dashboard/forms/pesanan-drawer';
import type { ProdukKatalog } from '@/types/dashboard';

/**
 * Helper untuk menyusun entitas minimal ProdukKatalog untuk pengujian.
 */
function buatMockProduk(
    id: string,
    stok: number,
    harga: number,
): ProdukKatalog {
    return {
        id,
        jenis_id: `jenis-${id}`,
        stok,
        harga,
    };
}

describe('clampJumlahTerhadapStok', () => {
    it('mengembalikan 0 apabila stok bernilai 0 atau negatif', () => {
        expect(clampJumlahTerhadapStok(5, 0)).toBe(0);
        expect(clampJumlahTerhadapStok(3, -5)).toBe(0);
        expect(clampJumlahTerhadapStok(0, 0)).toBe(0);
        expect(clampJumlahTerhadapStok(1, NaN)).toBe(0);
    });

    it('meng-clamp kuantitas di bawah 1 menjadi 1 selama stok tersedia (>= 1)', () => {
        expect(clampJumlahTerhadapStok(0, 10)).toBe(1);
        expect(clampJumlahTerhadapStok(-3, 10)).toBe(1);
        expect(clampJumlahTerhadapStok(NaN, 10)).toBe(1);
    });

    it('mempertahankan nilai kuantitas yang berada di antara 1 dan stok', () => {
        expect(clampJumlahTerhadapStok(1, 10)).toBe(1);
        expect(clampJumlahTerhadapStok(5, 10)).toBe(5);
        expect(clampJumlahTerhadapStok(10, 10)).toBe(10);
    });

    it('meng-clamp nilai kuantitas yang melebihi batas stok ke nilai stok maksimal', () => {
        expect(clampJumlahTerhadapStok(15, 10)).toBe(10);
        expect(clampJumlahTerhadapStok(100, 7)).toBe(7);
    });
});

describe('hitungRingkasanPesanan', () => {
    it('menghitung total item valid, total kuantitas, dan total harga untuk multi-item valid', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            ['prod-1', buatMockProduk('prod-1', 20, 15000)],
            ['prod-2', buatMockProduk('prod-2', 10, 25000)],
        ]);

        const items: OrderItemRow[] = [
            { produk_katalog_id: 'prod-1', jumlah: 4 },
            { produk_katalog_id: 'prod-2', jumlah: 2 },
        ];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.totalItemValid).toBe(2);
        expect(ringkasan.totalKuantitas).toBe(6);
        expect(ringkasan.totalHarga).toBe(110000);
        expect(ringkasan.hasInvalidRow).toBe(false);
    });

    it('menandai hasInvalidRow bernilai true apabila kuantitas melebihi stok yang tersedia', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            ['prod-1', buatMockProduk('prod-1', 10, 15000)],
        ]);

        const items: OrderItemRow[] = [
            { produk_katalog_id: 'prod-1', jumlah: 15 },
        ];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.hasInvalidRow).toBe(true);
        expect(ringkasan.totalItemValid).toBe(0);
        expect(ringkasan.totalKuantitas).toBe(0);
        expect(ringkasan.totalHarga).toBe(0);
    });

    it('menandai hasInvalidRow bernilai true apabila kuantitas kurang dari 1', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            ['prod-1', buatMockProduk('prod-1', 10, 15000)],
        ]);

        const items: OrderItemRow[] = [
            { produk_katalog_id: 'prod-1', jumlah: 0 },
        ];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.hasInvalidRow).toBe(true);
        expect(ringkasan.totalItemValid).toBe(0);
    });

    it('mengembalikan total kuantitas 0, total harga 0, total item valid 0, dan hasInvalidRow true untuk daftar item kosong', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            ['prod-1', buatMockProduk('prod-1', 10, 15000)],
        ]);

        const items: OrderItemRow[] = [];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.totalItemValid).toBe(0);
        expect(ringkasan.totalKuantitas).toBe(0);
        expect(ringkasan.totalHarga).toBe(0);
        expect(ringkasan.hasInvalidRow).toBe(true);
    });

    it('menangani produk yang tidak ditemukan di katalogMap secara aman tanpa runtime crash', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            ['prod-1', buatMockProduk('prod-1', 10, 15000)],
        ]);

        const items: OrderItemRow[] = [
            { produk_katalog_id: 'prod-tidak-ada', jumlah: 2 },
            { produk_katalog_id: 'prod-1', jumlah: 3 },
        ];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.hasInvalidRow).toBe(true);
        expect(ringkasan.totalItemValid).toBe(1);
        expect(ringkasan.totalKuantitas).toBe(3);
        expect(ringkasan.totalHarga).toBe(45000);
    });

    it('menangani produk dengan harga undefined/null dengan fallback nilai 0 secara aman', () => {
        const katalogMap = new Map<string, ProdukKatalog>([
            [
                'prod-1',
                {
                    id: 'prod-1',
                    jenis_id: 'jenis-1',
                    stok: 10,
                    harga: undefined as unknown as number,
                },
            ],
        ]);

        const items: OrderItemRow[] = [
            { produk_katalog_id: 'prod-1', jumlah: 2 },
        ];

        const ringkasan = hitungRingkasanPesanan(items, katalogMap);

        expect(ringkasan.hasInvalidRow).toBe(false);
        expect(ringkasan.totalItemValid).toBe(1);
        expect(ringkasan.totalKuantitas).toBe(2);
        expect(ringkasan.totalHarga).toBe(0);
    });
});
