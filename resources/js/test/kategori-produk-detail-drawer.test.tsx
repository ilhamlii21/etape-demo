import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { KategoriProdukDetailDrawer } from '@/components/dashboard/kategori-produk-detail-drawer';
import { METODE_PERBANYAKAN, POLA_PANEN, TIPE_JENIS_PRODUK } from '@/constants';
import { USER_ROLES } from '@/constants/roles';
import type { KategoriProduk } from '@/types/dashboard';

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        ...props
    }: {
        href: string;
        children: React.ReactNode;
    }) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    usePage: () => ({
        props: { auth: { user: { role: USER_ROLES.ADMIN_PUSAT } } },
    }),
}));

const contohKategori: KategoriProduk = {
    id: 'kat-1',
    sub_bidang_id: 'sub-1',
    nama_kategori: 'Sayuran Buah',
    created_at: '10 Nov 2026',
    total_jenis: 2,
    total_tanaman: 1,
    total_bibit: 1,
    total_siklus_aktif: 4,
    total_jenis_berproduksi: 1,
    total_produk_katalog: 3,
    rata_durasi_hari: 60,
    min_durasi_hari: 45,
    max_durasi_hari: 75,
    sub_bidang: {
        id: 'sub-1',
        bidang_id: 'bid-1',
        nama_sub_bidang: 'Hortikultura',
        bidang: {
            id: 'bid-1',
            nama_bidang: 'Pertanian',
        },
    },
    jenis_produk: [
        {
            id: 'jen-1',
            kategori_produk_id: 'kat-1',
            nama_jenis: 'Cabai Rawit',
            type: TIPE_JENIS_PRODUK.TANAMAN,
            durasi_panen_hari: 75,
            pola_panen: POLA_PANEN.PANEN_BERULANG,
            total_siklus_aktif: 4,
            total_produk_katalog: 3,
        },
        {
            id: 'jen-2',
            kategori_produk_id: 'kat-1',
            nama_jenis: 'Bibit Tomat Okulasi',
            type: TIPE_JENIS_PRODUK.BIBIT_POHON,
            durasi_panen_hari: null,
            pola_panen: null,
            metode_perbanyakan: METODE_PERBANYAKAN.OKULASI,
            total_siklus_aktif: 0,
            total_produk_katalog: 0,
        },
    ],
};

describe('KategoriProdukDetailDrawer', () => {
    it('tidak merender apa pun tanpa entitas terpilih', () => {
        const { container } = render(
            <KategoriProdukDetailDrawer
                detail={null}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('merender 4 bento metrik secara ringkas tanpa subteks yapping', () => {
        render(
            <KategoriProdukDetailDrawer
                detail={contohKategori}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getByText('Sayuran Buah')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();
        expect(screen.getByText('Siklus Tanam Aktif')).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
        expect(screen.getByText('Produk Katalog')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();
        expect(screen.getByText('Rata-rata Durasi Panen')).toBeInTheDocument();
        expect(screen.getByText('~60 Hari')).toBeInTheDocument();

        expect(
            screen.queryByText(/jenis dibudidayakan/),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByText('Tampil di etalase publik'),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByText('Estimasi panen tanaman'),
        ).not.toBeInTheDocument();
        expect(screen.queryByText('Terstruktur')).not.toBeInTheDocument();
    });

    it('merender EntityLink ke Bidang, Sub Bidang, dan Jenis Produk terhubung', () => {
        render(
            <KategoriProdukDetailDrawer
                detail={contohKategori}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getByRole('link', { name: 'Pertanian' })).toHaveAttribute(
            'href',
            '/dashboard/bidang?id=bid-1',
        );
        expect(
            screen.getByRole('link', { name: 'Hortikultura' }),
        ).toHaveAttribute('href', '/dashboard/sub-bidang?id=sub-1');
        expect(
            screen.getByRole('link', { name: 'Cabai Rawit' }),
        ).toHaveAttribute('href', '/dashboard/jenis-produk?id=jen-1');
        expect(
            screen.getByRole('link', { name: 'Bibit Tomat Okulasi' }),
        ).toHaveAttribute('href', '/dashboard/jenis-produk?id=jen-2');
    });

    it('menampilkan keadaan kosong saat belum ada jenis produk terhubung', () => {
        render(
            <KategoriProdukDetailDrawer
                detail={{
                    ...contohKategori,
                    total_jenis: 0,
                    total_tanaman: 0,
                    total_bibit: 0,
                    total_siklus_aktif: 0,
                    total_jenis_berproduksi: 0,
                    total_produk_katalog: 0,
                    rata_durasi_hari: null,
                    min_durasi_hari: null,
                    max_durasi_hari: null,
                    jenis_produk: [],
                }}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(
            screen.getByText('Belum ada jenis produk terhubung.'),
        ).toBeInTheDocument();
        expect(screen.getByText('Belum Ada Jenis')).toBeInTheDocument();
    });
});
