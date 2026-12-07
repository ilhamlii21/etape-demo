import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ImageUpload from '@/components/ui/image-upload';

describe('ImageUpload', () => {
    beforeEach(() => {
        global.URL.createObjectURL = vi.fn(() => 'blob:mock-preview-url');
        global.URL.revokeObjectURL = vi.fn();
    });

    it('menampilkan pratinjau foto awal dari currentUrl', () => {
        render(
            <ImageUpload
                currentUrl="https://example.com/foto-lama.jpg"
                onChange={vi.fn()}
                label="Foto Profil"
            />,
        );

        const img = screen.getByAltText('Pratinjau Foto Profil');

        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', 'https://example.com/foto-lama.jpg');
        expect(screen.getByText('Foto Saat Ini')).toBeInTheDocument();
    });

    it('memiliki pemilih berkas drag and drop dengan label "Pilih Foto"', () => {
        render(<ImageUpload onChange={vi.fn()} />);

        const buttons = screen.getAllByRole('button', { name: 'Pilih Foto' });

        expect(buttons.length).toBeGreaterThan(0);
        expect(
            screen.getByText('atau seret dan lepas foto ke sini'),
        ).toBeInTheDocument();
    });

    it('menampilkan tombol "Hapus Foto" dan menghapus pratinjau currentUrl saat diklik', () => {
        const handleChange = vi.fn();
        const handleDeleteCurrent = vi.fn();

        render(
            <ImageUpload
                currentUrl="https://example.com/foto-lama.jpg"
                onChange={handleChange}
                onDeleteCurrentUrl={handleDeleteCurrent}
                label="Foto Profil"
            />,
        );

        const deleteButton = screen.getByRole('button', {
            name: /Hapus Foto/i,
        });

        expect(deleteButton).toBeInTheDocument();

        fireEvent.click(deleteButton);

        expect(handleChange).toHaveBeenCalledWith(null);
        expect(handleDeleteCurrent).toHaveBeenCalledTimes(1);
        expect(
            screen.queryByAltText('Pratinjau Foto Profil'),
        ).not.toBeInTheDocument();
    });

    it('menampilkan pratinjau berkas baru yang diunggah dan memanggil onChange', () => {
        const handleChange = vi.fn();
        const { container } = render(<ImageUpload onChange={handleChange} />);

        const fileInput = container.querySelector(
            'input[type="file"]',
        ) as HTMLInputElement;

        const file = new File(['konten-gambar-dummy'], 'avatar.png', {
            type: 'image/png',
        });

        fireEvent.change(fileInput, { target: { files: [file] } });

        expect(handleChange).toHaveBeenCalledWith(file);
        expect(
            screen.getByAltText('Pratinjau foto yang diunggah'),
        ).toHaveAttribute('src', 'blob:mock-preview-url');
        expect(screen.getByText('Foto Baru')).toBeInTheDocument();
        expect(screen.getByText('avatar.png')).toBeInTheDocument();
    });

    it('memvalidasi batas maksimal ukuran 2 MB dan menolak berkas yang melebihi batas', () => {
        const handleChange = vi.fn();
        const { container } = render(
            <ImageUpload onChange={handleChange} maxSizeKb={2048} />,
        );

        const fileInput = container.querySelector(
            'input[type="file"]',
        ) as HTMLInputElement;

        // Berkas ukuran 3 MB (3 * 1024 * 1024 bytes)
        const largeFile = new File(['a'.repeat(3000)], 'foto-besar.jpg', {
            type: 'image/jpeg',
        });
        Object.defineProperty(largeFile, 'size', {
            value: 3 * 1024 * 1024,
        });

        fireEvent.change(fileInput, { target: { files: [largeFile] } });

        expect(handleChange).not.toHaveBeenCalled();
        expect(
            screen.getByText('Ukuran foto melebihi batas maksimal 2 MB.'),
        ).toBeInTheDocument();
    });

    it('memvalidasi format berkas non-gambar', () => {
        const handleChange = vi.fn();
        const { container } = render(<ImageUpload onChange={handleChange} />);

        const fileInput = container.querySelector(
            'input[type="file"]',
        ) as HTMLInputElement;

        const pdfFile = new File(['dummy-pdf'], 'dokumen.pdf', {
            type: 'application/pdf',
        });

        fireEvent.change(fileInput, { target: { files: [pdfFile] } });

        expect(handleChange).not.toHaveBeenCalled();
        expect(
            screen.getByText(
                'Format berkas tidak valid. Harap pilih berkas gambar.',
            ),
        ).toBeInTheDocument();
    });

    it('dapat menerima berkas via drag and drop', () => {
        const handleChange = vi.fn();
        render(<ImageUpload onChange={handleChange} />);

        const dropzone = screen.getByRole('button', {
            name: /atau seret dan lepas foto ke sini/i,
        });

        const file = new File(['dummy-img'], 'drop-image.png', {
            type: 'image/png',
        });

        fireEvent.dragEnter(dropzone);
        fireEvent.dragOver(dropzone);
        fireEvent.drop(dropzone, {
            dataTransfer: {
                files: [file],
            },
        });

        expect(handleChange).toHaveBeenCalledWith(file);
        expect(screen.getByText('drop-image.png')).toBeInTheDocument();
    });

    it('dapat membatalkan berkas yang baru diunggah', () => {
        const handleChange = vi.fn();
        const { container } = render(<ImageUpload onChange={handleChange} />);

        const fileInput = container.querySelector(
            'input[type="file"]',
        ) as HTMLInputElement;

        const file = new File(['konten-gambar'], 'test.png', {
            type: 'image/png',
        });

        fireEvent.change(fileInput, { target: { files: [file] } });
        expect(screen.getByText('test.png')).toBeInTheDocument();

        const cancelButton = screen.getByRole('button', { name: /^Batal$/i });
        fireEvent.click(cancelButton);

        expect(handleChange).toHaveBeenLastCalledWith(null);
        expect(screen.queryByText('test.png')).not.toBeInTheDocument();
    });
});
