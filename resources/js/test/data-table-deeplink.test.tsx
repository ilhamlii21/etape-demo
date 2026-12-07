import { render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';

interface Baris {
    id: string;
    nama: string;
}

const data: Baris[] = Array.from({ length: 20 }, (_, i) => ({
    id: `i-${i}`,
    nama: `Baris ${i}`,
}));

const columns: TableColumn<Baris>[] = [
    {
        key: 'nama',
        label: 'Nama',
        render: (item) => item.nama,
    },
];

// jsdom tidak menyediakan scrollIntoView; penyorotan baris memanggilnya.
beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

describe('DataTable deep-link', () => {
    it('berpindah ke halaman baris target, bukan halaman pertama', async () => {
        const onPageChange = vi.fn();

        render(
            <DataTable
                columns={columns}
                data={data}
                hideSearch={true}
                itemsPerPage={5}
                page={1}
                onPageChange={onPageChange}
                focusId="i-12"
            />,
        );

        // Indeks 12 ada di halaman 3 (0-4, 5-9, 10-14).
        await waitFor(() => expect(onPageChange).toHaveBeenCalledWith(3));
    });

    it('tetap menampilkan halaman pertama bila target sudah di sana', async () => {
        const onPageChange = vi.fn();

        render(
            <DataTable
                columns={columns}
                data={data}
                hideSearch={true}
                itemsPerPage={5}
                page={1}
                onPageChange={onPageChange}
                focusId="i-2"
            />,
        );

        expect(screen.getByText('Baris 2')).toBeInTheDocument();
        expect(onPageChange).not.toHaveBeenCalled();
    });

    it('menampilkan baris target saat halaman berasal dari URL', () => {
        render(
            <DataTable
                columns={columns}
                data={data}
                hideSearch={true}
                itemsPerPage={5}
                page={3}
                onPageChange={() => {}}
                focusId="i-12"
            />,
        );

        expect(screen.getByText('Baris 12')).toBeInTheDocument();
        expect(screen.queryByText('Baris 0')).not.toBeInTheDocument();
    });
});

/**
 * Regresi: tabel tanpa kendali URL sama sekali.
 *
 * Penjaga "hanya sekali per focusId" dulu menyimpan `focusId ?? null` lalu
 * membandingkannya dengan `focusId` mentah. Tanpa prop `focusId`, `undefined`
 * tidak pernah sama dengan `null`, sehingga state tidak konvergen dan React
 * melempar "Too many re-renders" — mematikan seluruh pohon komponen dan
 * menyisakan layar kosong. Kasus inilah yang dipakai hampir semua halaman.
 */
describe('DataTable tanpa kendali halaman', () => {
    it('merender tanpa page, onPageChange, maupun focusId', () => {
        render(<DataTable columns={columns} data={data} itemsPerPage={8} />);

        expect(screen.getByText('Baris 0')).toBeInTheDocument();
    });

    it('merender dengan tab penyaring tanpa kendali halaman', () => {
        render(
            <DataTable
                columns={columns}
                data={data}
                itemsPerPage={8}
                filterTabs={['Semua', 'Tersedia', 'Menunggu Panen']}
                activeTab="Semua"
            />,
        );

        expect(screen.getByText('Baris 0')).toBeInTheDocument();
    });

    it('merender dengan focusId tanpa page maupun onPageChange', () => {
        render(
            <DataTable
                columns={columns}
                data={data}
                itemsPerPage={5}
                focusId="i-12"
            />,
        );

        // Halaman internal yang berpindah, bukan URL.
        expect(screen.getByText('Baris 12')).toBeInTheDocument();
    });
});
