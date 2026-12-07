import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it } from 'vitest';
import { StatsDashboard } from '@/components/landing/stats-dashboard';

describe('StatsDashboard', () => {
    it('merender nilai default 0 ketika stats tidak diberikan', () => {
        render(<StatsDashboard />);

        expect(screen.getByText('Petani Mitra')).toBeInTheDocument();
        expect(screen.getByText('Jumlah Panen Raya')).toBeInTheDocument();
        expect(screen.getAllByText('0')).toHaveLength(2);
    });

    it('merender data jumlah petani asli dan jumlah panen raya dengan format yang benar', () => {
        render(
            <StatsDashboard
                stats={{
                    total_petani: 1250,
                    total_panen_raya: 840,
                }}
            />,
        );

        expect(screen.getByText('Petani Mitra')).toBeInTheDocument();
        expect(screen.getByText('Jumlah Panen Raya')).toBeInTheDocument();
        expect(screen.getByText('1.250')).toBeInTheDocument();
        expect(screen.getByText('840')).toBeInTheDocument();
        expect(screen.getByText('Terdaftar')).toBeInTheDocument();
        expect(screen.getByText('Panen Terealisasi')).toBeInTheDocument();
    });

    it('merender tautan Lihat Statistik yang mengarah ke /statistik', () => {
        render(<StatsDashboard />);

        const link = screen.getByRole('link', { name: /Lihat Statistik/i });
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', '/statistik');
    });
});
