import { router } from '@inertiajs/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProfilePhotoForm from '@/components/profile-photo-form';

vi.mock('@inertiajs/react', () => ({
    router: { post: vi.fn(), delete: vi.fn() },
}));

vi.mock('@/actions/App/Http/Controllers/Settings/ProfileController', () => ({
    default: {
        uploadFoto: () => ({ url: '/settings/profile/foto', method: 'post' }),
        hapusFoto: () => ({ url: '/settings/profile/foto', method: 'delete' }),
    },
}));

const pilihBerkas = (container: HTMLElement): File => {
    const input = container.querySelector(
        'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(['gambar'], 'foto.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });

    return file;
};

describe('ProfilePhotoForm', () => {
    beforeEach(() => {
        global.URL.createObjectURL = vi.fn(() => 'blob:pratinjau');
        global.URL.revokeObjectURL = vi.fn();
    });

    afterEach(() => {
        vi.clearAllMocks();
        vi.useRealTimers();
    });

    it('menampilkan foto saat ini dengan penanda versi', () => {
        render(
            <ProfilePhotoForm
                user={{
                    foto_url: '/storage/profil/u-1/foto.webp',
                    updated_at: '2026-10-07T00:00:00Z',
                }}
            />,
        );

        expect(screen.getByAltText('Pratinjau Foto Profil')).toHaveAttribute(
            'src',
            '/storage/profil/u-1/foto.webp?v=2026-10-07T00%3A00%3A00Z',
        );
    });

    it('baru menampilkan "Simpan Foto" setelah foto dipilih, tanpa mengunggah otomatis', () => {
        const { container } = render(<ProfilePhotoForm user={{}} />);

        expect(
            screen.queryByRole('button', { name: 'Simpan Foto' }),
        ).not.toBeInTheDocument();

        pilihBerkas(container);

        expect(
            screen.getByRole('button', { name: 'Simpan Foto' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Foto belum disimpan.')).toBeInTheDocument();
        expect(router.post).not.toHaveBeenCalled();
    });

    it('mengunggah foto sebagai multipart saat "Simpan Foto" ditekan', () => {
        const { container } = render(<ProfilePhotoForm user={{}} />);
        const file = pilihBerkas(container);

        fireEvent.click(screen.getByRole('button', { name: 'Simpan Foto' }));

        expect(router.post).toHaveBeenCalledWith(
            '/settings/profile/foto',
            { foto: file },
            expect.objectContaining({ forceFormData: true }),
        );
    });

    it('"Batal" membuang foto yang dipilih', () => {
        const { container } = render(<ProfilePhotoForm user={{}} />);
        pilihBerkas(container);

        fireEvent.click(screen.getByRole('button', { name: /^Batal$/ }));

        expect(
            screen.queryByRole('button', { name: 'Simpan Foto' }),
        ).not.toBeInTheDocument();
    });

    it('menampilkan pesan galat server', () => {
        vi.mocked(router.post).mockImplementation((_url, _data, options) => {
            options?.onError?.({ foto: 'The foto field must be an image.' });
        });

        const { container } = render(<ProfilePhotoForm user={{}} />);
        pilihBerkas(container);
        fireEvent.click(screen.getByRole('button', { name: 'Simpan Foto' }));

        expect(
            screen.getByText('The foto field must be an image.'),
        ).toBeInTheDocument();
    });

    it('membatalkan konfirmasi hapus tidak menghapus dan memulihkan pratinjau', () => {
        render(
            <ProfilePhotoForm
                user={{ foto_url: '/storage/profil/u-1/foto.webp' }}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: /Hapus Foto/ }));

        expect(screen.getByText('Hapus Foto Profil')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /^Batal$/ }));

        expect(router.delete).not.toHaveBeenCalled();
        expect(screen.queryByText('Hapus Foto Profil')).not.toBeInTheDocument();
        expect(
            screen.getByAltText('Pratinjau Foto Profil'),
        ).toBeInTheDocument();
    });

    it('menghapus foto setelah konfirmasi', async () => {
        vi.useFakeTimers();

        render(
            <ProfilePhotoForm
                user={{ foto_url: '/storage/profil/u-1/foto.webp' }}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: /Hapus Foto/ }));

        // Modal mengunci tombol "Hapus" selama hitung mundur 3 detik.
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: /^Hapus$/ }));
        });

        expect(router.delete).toHaveBeenCalledWith(
            '/settings/profile/foto',
            expect.objectContaining({ preserveScroll: true }),
        );
    });
});
