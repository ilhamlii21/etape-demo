import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PesananCard from '@/components/dashboard/pesanan-card';
import PesananDetailDrawer from '@/components/dashboard/pesanan-detail-drawer';
import { USER_ROLES } from '@/constants/roles';
import type { Pesanan } from '@/types/dashboard';

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        title,
        children,
        onClick,
        className,
    }: {
        href: string;
        title?: string;
        children: React.ReactNode;
        onClick?: () => void;
        className?: string;
    }) => (
        <a href={href} title={title} onClick={onClick} className={className}>
            {children}
        </a>
    ),
    usePage: () => ({
        props: {
            auth: {
                user: {
                    id: 'admin-1',
                    nama: 'Super Admin',
                    email: 'super@etape.id',
                    role: USER_ROLES.SUPER_ADMIN,
                },
            },
        },
    }),
}));

const samplePesanan: Pesanan = {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    dibuat_oleh: 'user-admin-1',
    total_harga: 175000,
    created_at: '2026-09-18T10:30:00.000Z',
    updated_at: '2026-09-18T10:30:00.000Z',
    pembuat: {
        id: 'user-admin-1',
        nama: 'Budi Santoso',
        email: 'budi@etape.id',
        role: USER_ROLES.ADMIN_CHAPTER,
        chapter_pasar_id: 'chap-1',
        chapter_pasar: {
            id: 'chap-1',
            nama: 'Banyumas Barat',
        },
    },
    detail_pesanan: [
        {
            id: 'det-1',
            pesanan_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
            produk_katalog_id: 'kat-1',
            jumlah: 10,
            harga_satuan: 15000,
            created_at: '2026-09-18T10:30:00.000Z',
            updated_at: '2026-09-18T10:30:00.000Z',
            produk_katalog: {
                id: 'kat-1',
                jenis_id: 'jenis-1',
                kecamatan_id: 'kec-1',
                stok: 90,
                harga: 15000,
                created_at: '2026-09-01',
                updated_at: '2026-09-18',
                jenis_produk: {
                    id: 'jenis-1',
                    kategori_produk_id: 'kat-prod-1',
                    nama_jenis: 'Beras Pandan Wangi',
                    type: 'tanaman',
                    durasi_panen_hari: 90,
                },
                kecamatan: {
                    id: 'kec-1',
                    chapter_pasar_id: 'chap-1',
                    nama: 'Ajibarang',
                    chapter_pasar: {
                        id: 'chap-1',
                        nama: 'Banyumas Barat',
                    },
                },
            },
        },
        {
            id: 'det-2',
            pesanan_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
            produk_katalog_id: 'kat-2',
            jumlah: 5,
            harga_satuan: 5000,
            created_at: '2026-09-18T10:30:00.000Z',
            updated_at: '2026-09-18T10:30:00.000Z',
            produk_katalog: {
                id: 'kat-2',
                jenis_id: 'jenis-2',
                kecamatan_id: 'kec-2',
                stok: 45,
                harga: 5000,
                created_at: '2026-09-01',
                updated_at: '2026-09-18',
                jenis_produk: {
                    id: 'jenis-2',
                    kategori_produk_id: 'kat-prod-2',
                    nama_jenis: 'Bibit Durian Bawor',
                    type: 'bibit_pohon',
                    durasi_panen_hari: null,
                },
                kecamatan: {
                    id: 'kec-2',
                    chapter_pasar_id: 'chap-1',
                    nama: 'Sumbang',
                },
            },
        },
    ],
};

describe('PesananCard & PesananDetailDrawer', () => {
    it('merender PesananCard dengan EntityLink, ringkasan kuantitas, dan tombol aksi ikon', () => {
        const onViewDetail = vi.fn();

        render(
            <PesananCard item={samplePesanan} onViewDetail={onViewDetail} />,
        );

        expect(screen.getByText('Beras Pandan Wangi')).toBeInTheDocument();
        expect(screen.getByText('+1 lainnya')).toBeInTheDocument();
        expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
        expect(screen.getByText('Kec. Ajibarang')).toBeInTheDocument();
        expect(screen.getByText('Kec. Sumbang')).toBeInTheDocument();
        expect(screen.getByText('10 Kg • 5 Batang')).toBeInTheDocument();
        expect(screen.getByText('Rp 5.000 – Rp 15.000')).toBeInTheDocument();
        expect(screen.getByText('Rentang 2 Jenis Produk')).toBeInTheDocument();
        expect(screen.getByText('Rp 175.000')).toBeInTheDocument();

        const btnPillLainnya = screen.getByRole('button', {
            name: 'Lihat Rincian (+1 lainnya)',
        });
        fireEvent.click(btnPillLainnya);
        expect(onViewDetail).toHaveBeenCalledWith(samplePesanan);

        const btnDetail = screen.getByRole('button', {
            name: 'Lihat Rincian Pesanan',
        });
        fireEvent.click(btnDetail);

        expect(onViewDetail).toHaveBeenCalledTimes(2);
    });

    it('merender PesananDetailDrawer (SlideOverDrawer) dengan rincian produk dan EntityLink', () => {
        const onClose = vi.fn();

        render(
            <PesananDetailDrawer
                isOpen={true}
                onClose={onClose}
                pesanan={samplePesanan}
            />,
        );

        expect(screen.getByText('Pesanan #a1b2c3d4')).toBeInTheDocument();
        expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
        expect(screen.getByText('2 Kecamatan')).toBeInTheDocument();
        expect(
            screen.getAllByText('Kec. Ajibarang').length,
        ).toBeGreaterThanOrEqual(2);
        expect(
            screen.getAllByText('Kec. Sumbang').length,
        ).toBeGreaterThanOrEqual(2);
        expect(screen.getByText('Beras Pandan Wangi')).toBeInTheDocument();
        expect(screen.getByText('Bibit Durian Bawor')).toBeInTheDocument();
        expect(screen.getByText('Rp 150.000')).toBeInTheDocument();
        expect(screen.getByText('Rp 25.000')).toBeInTheDocument();
    });
});
