import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BibitPohonDrawer } from '@/components/dashboard/forms/bibit-pohon-drawer';
import type { BibitPohon } from '@/types/dashboard';

vi.mock('@inertiajs/react', () => ({
    router: { post: vi.fn(), put: vi.fn() },
    usePage: () => ({
        props: {
            auth: { user: { id: 'u-1', role: 'admin_pusat' } },
            master: {
                // Satu bibit pohon dan satu tanaman; hanya yang pertama sah
                // dipakai baris bibit (backend memakai Rule::exists type).
                jenisProduks: [
                    {
                        id: 'j-1',
                        nama_jenis: 'Durian Bawor',
                        type: 'bibit_pohon',
                    },
                    {
                        id: 'j-2',
                        nama_jenis: 'Cabai Merah',
                        type: 'tanaman',
                    },
                ],
                lahans: [],
            },
        },
    }),
}));

vi.mock('@/routes/bibit-pohon', () => ({
    store: { url: () => '/bibit-pohon' },
    update: { url: (id: string) => `/bibit-pohon/${id}` },
}));

const bibit = {
    id: 'b-1',
    lahan_id: 'l-1',
    jenis_id: 'j-1',
    nama_jenis: 'Bibit Durian Bawor',
    umur_bulan: 6,
    tinggi_bibit_cm: 45,
    stok_bibit: 300,
} as BibitPohon;

describe('BibitPohonDrawer', () => {
    it('memanggil onBack saat panah Kembali ditekan', () => {
        const onBack = vi.fn();
        const onClose = vi.fn();

        render(
            <BibitPohonDrawer
                isOpen
                onClose={onClose}
                onBack={onBack}
                bibit={bibit}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: /kembali/i }));

        expect(onBack).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('menutup drawer saat Kembali ditekan tanpa tujuan kembali', () => {
        const onClose = vi.fn();

        render(<BibitPohonDrawer isOpen onClose={onClose} bibit={bibit} />);

        fireEvent.click(screen.getByRole('button', { name: /kembali/i }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('hanya menawarkan jenis produk bertipe bibit pohon', () => {
        render(<BibitPohonDrawer isOpen onClose={() => {}} />);

        // Daftar pilihan baru dirender setelah combobox dibuka lewat fokus.
        fireEvent.focus(
            screen.getByPlaceholderText('Pilih jenis bibit pohon...'),
        );

        expect(screen.getByText(/Durian Bawor/)).toBeInTheDocument();
        expect(screen.queryByText(/Cabai Merah/)).not.toBeInTheDocument();
    });
});
