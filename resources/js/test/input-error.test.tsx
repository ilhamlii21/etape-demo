import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import InputError from '@/components/input-error';

describe('InputError', () => {
    it('tampilkan pesan error jika prop message diberikan', () => {
        render(<InputError message="Email wajib diisi" />);

        expect(screen.getByText('Email wajib diisi')).toBeInTheDocument();
    });

    it('tidak render apa-apa jika prop message kosong', () => {
        const { container } = render(<InputError />);

        expect(container.firstChild).toBeNull();
    });

    it('tidak render apa-apa jika prop message undefined', () => {
        const { container } = render(<InputError message={undefined} />);

        expect(container.firstChild).toBeNull();
    });

    it('terapkan className kustom', () => {
        render(<InputError message="Error" className="mt-2" />);

        const el = screen.getByText('Error');

        expect(el).toHaveClass('mt-2');
        expect(el).toHaveClass('text-sm');
        expect(el).toHaveClass('text-red-600');
    });
});
