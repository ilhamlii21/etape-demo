import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JenisProdukDrawer } from '@/components/dashboard/forms/jenis-produk-drawer';
import type { JenisProduk } from '@/types/dashboard';

const post = vi.fn();
const put = vi.fn();

vi.mock('@inertiajs/react', () => ({
    router: {
        post: (...args: unknown[]) => post(...args),
        put: (...args: unknown[]) => put(...args),
    },
    usePage: () => ({
        props: {
            master: {
                kategoriProduks: [{ id: 'kat-1', nama_kategori: 'Sayuran' }],
            },
        },
    }),
}));

vi.mock('@/routes/jenis-produk', () => ({
    store: { url: () => '/jenis-produk' },
    update: { url: (id: string) => `/jenis-produk/${id}` },
}));

describe('JenisProdukDrawer', () => {
    beforeEach(() => {
        post.mockClear();
        put.mockClear();
    });

    it('kirim field tanaman lengkap saat tipe Tanaman dipilih', () => {
        render(<JenisProdukDrawer isOpen onClose={() => {}} />);

        fireEvent.click(screen.getByText('Simpan ke Katalog'));

        expect(post).toHaveBeenCalledTimes(1);

        const [url, payload] = post.mock.calls[0] as [
            string,
            Record<string, unknown>,
        ];

        expect(url).toBe('/jenis-produk');
        expect(payload.type).toBe('tanaman');
        expect(payload.pola_panen).toBe('sekali_panen');
        expect(payload.durasi_panen_hari).toBe(60);
        // Field milik bibit pohon tidak boleh ikut terkirim: backend memakai
        // prohibited_if dan akan menolak payload campuran.
        expect(payload).not.toHaveProperty('metode_perbanyakan');
        expect(payload).not.toHaveProperty('interval_panen_hari');
        expect(payload).not.toHaveProperty('jumlah_interval');
    });

    it('kirim metode perbanyakan tanpa durasi panen saat tipe Bibit Pohon dipilih', () => {
        render(<JenisProdukDrawer isOpen onClose={() => {}} />);

        fireEvent.click(screen.getByText('Bibit Pohon'));
        fireEvent.click(screen.getByText('Simpan ke Katalog'));

        const [, payload] = post.mock.calls[0] as [
            string,
            Record<string, unknown>,
        ];

        expect(payload.type).toBe('bibit_pohon');
        expect(payload.metode_perbanyakan).toBe('bibit');
        expect(payload).not.toHaveProperty('durasi_panen_hari');
        expect(payload).not.toHaveProperty('pola_panen');
    });

    it('tidak mengirim type saat mengubah jenis produk yang sudah ada', () => {
        const jenisProduk = {
            id: 'jp-1',
            kategori_produk_id: 'kat-1',
            nama_jenis: 'Cabai Merah',
            type: 'tanaman',
            durasi_panen_hari: 90,
            pola_panen: 'sekali_panen',
        } as JenisProduk;

        render(
            <JenisProdukDrawer
                isOpen
                onClose={() => {}}
                jenisProduk={jenisProduk}
            />,
        );

        fireEvent.click(screen.getByText('Simpan Perubahan'));

        const [url, payload] = put.mock.calls[0] as [
            string,
            Record<string, unknown>,
        ];

        // Kontroller menurunkan type dari route model, jadi payload tidak perlu
        // (dan tidak boleh) memuatnya.
        expect(url).toBe('/jenis-produk/jp-1');
        expect(payload).not.toHaveProperty('type');
        expect(payload.durasi_panen_hari).toBe(90);
    });

    it('merender bidang unggah foto pada mode tambah', () => {
        render(<JenisProdukDrawer isOpen onClose={() => {}} />);

        expect(screen.getByText('Foto Jenis Produk')).toBeInTheDocument();
    });
});
