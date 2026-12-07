import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PARAM_BULAN, PARAM_TAHUN } from '@/constants/params';
import StatistikIndex from '@/pages/statistik/index';
import type {
    JenisProdukTeratas,
    RingkasanStatistik,
    StatistikFilters,
} from '@/types/statistik';

const mockRouterGet = vi.fn();

// Mock Inertia react
vi.mock('@inertiajs/react', async () => {
    const actual = await vi.importActual('@inertiajs/react');

    return {
        ...actual,
        Head: ({ title }: { title: string }) => <title>{title}</title>,
        router: {
            get: (...args: unknown[]) => mockRouterGet(...args),
        },
    };
});

describe('Halaman Statistik Publik (StatistikIndex)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const mockRingkasan: RingkasanStatistik = {
        luas_lahan_aktif_m2: 1250000,
        jumlah_petak_aktif: 42,
        total_petani: 1250,
        jumlah_kecamatan_petani: 27,
    };

    const mockFilters: StatistikFilters = {
        tahun: 2026,
        bulan: 11,
    };

    const mockTahunTersedia = [2026, 2025, 2024];

    const mockJenisProdukTeratas: JenisProdukTeratas = {
        total_kg: 100000,
        lainnya_kg: 10000,
        items: [
            {
                peringkat: 1,
                jenis_id: 'j-1',
                nama_jenis: 'Padi Ciherang',
                total_kg: 35000,
                persen: 35.0,
            },
            {
                peringkat: 2,
                jenis_id: 'j-2',
                nama_jenis: 'Jagung Hibrida',
                total_kg: 20000,
                persen: 20.0,
            },
            {
                peringkat: 3,
                jenis_id: 'j-3',
                nama_jenis: 'Kedelai Anjasmoro',
                total_kg: 10000,
                persen: 10.0,
            },
            {
                peringkat: 4,
                jenis_id: 'j-4',
                nama_jenis: 'Ubi Kayu',
                total_kg: 8000,
                persen: 8.0,
            },
            {
                peringkat: 5,
                jenis_id: 'j-5',
                nama_jenis: 'Kacang Tanah',
                total_kg: 5000,
                persen: 5.0,
            },
            {
                peringkat: 6,
                jenis_id: 'j-6',
                nama_jenis: 'Bawang Merah',
                total_kg: 4000,
                persen: 4.0,
            },
            {
                peringkat: 7,
                jenis_id: 'j-7',
                nama_jenis: 'Cabai Rawit Merah',
                total_kg: 3000,
                persen: 3.0,
            },
            {
                peringkat: 8,
                jenis_id: 'j-8',
                nama_jenis: 'Cabai Merah Besar',
                total_kg: 2500,
                persen: 2.5,
            },
            {
                peringkat: 9,
                jenis_id: 'j-9',
                nama_jenis: 'Tomat Buah',
                total_kg: 1500,
                persen: 1.5,
            },
            {
                peringkat: 10,
                jenis_id: 'j-10',
                nama_jenis: 'Terung Ungu',
                total_kg: 1000,
                persen: 1.0,
            },
        ],
    };

    it('merender judul dan deskripsi halaman publik', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        expect(
            screen.getByRole('heading', { level: 1, name: 'Statistik' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Panen, lahan aktif, dan Petani Mitra di seluruh Kabupaten Banyumas.',
            ),
        ).toBeInTheDocument();
    });

    it('merender dua kartu metrik dengan angka, satuan, dan keterangan yang benar', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        // Kartu 1: Luas Lahan Aktif
        const kartuLahan = screen.getByTestId('kartu-metrik-luas-lahan');
        expect(kartuLahan).toBeInTheDocument();
        expect(kartuLahan).toHaveTextContent('Luas Lahan Aktif');
        expect(kartuLahan).toHaveTextContent('1.250.000');
        expect(kartuLahan).toHaveTextContent('m²');
        expect(kartuLahan).toHaveTextContent('42 Petak');

        // Kartu 2: Total Petani Mitra
        const kartuPetani = screen.getByTestId('kartu-metrik-total-petani');
        expect(kartuPetani).toBeInTheDocument();
        expect(kartuPetani).toHaveTextContent('Total Petani Mitra');
        expect(kartuPetani).toHaveTextContent('1.250');
        expect(kartuPetani).toHaveTextContent('Petani');
        expect(kartuPetani).toHaveTextContent('Tersebar di 27 Kecamatan');
    });

    it('merender seksi 10 Jenis Produk Teratas dengan judul dan subjudul periode baku', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={[2026, 2025, 2024]}
            />,
        );

        expect(
            screen.getByRole('heading', {
                level: 2,
                name: '10 Jenis Produk Teratas',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Panen disetujui bulan Nov 2026 di seluruh Kabupaten Banyumas',
            ),
        ).toBeInTheDocument();
    });

    it('merender 10 baris tabel, baris Lainnya, dan baris Total dengan porsi persen yang tepat', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        // Periksa 10 baris item
        expect(screen.getByText('Padi Ciherang')).toBeInTheDocument();
        expect(screen.getByText('35 Ton')).toBeInTheDocument();
        expect(screen.getByText('35,0%')).toBeInTheDocument();

        expect(screen.getByText('Terung Ungu')).toBeInTheDocument();
        expect(screen.getByText('1 Ton')).toBeInTheDocument();
        expect(screen.getByText('1,0%')).toBeInTheDocument();

        // Baris Lainnya
        const barisLainnya = screen.getByTestId('baris-jenis-lainnya');
        expect(barisLainnya).toBeInTheDocument();
        expect(barisLainnya).toHaveTextContent('Lainnya');
        expect(barisLainnya).toHaveTextContent('10 Ton');
        expect(barisLainnya).toHaveTextContent('10,0%');

        // Baris Total
        const barisTotal = screen.getByTestId('baris-jenis-total');
        expect(barisTotal).toBeInTheDocument();
        expect(barisTotal).toHaveTextContent('Total');
        expect(barisTotal).toHaveTextContent('100 Ton');
        expect(barisTotal).toHaveTextContent('100%');
    });

    it('merender diagram lingkaran SVG dengan seluruh irisan dan atribut aksesibilitas', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        const container = screen.getByTestId('pie-chart-container');
        expect(container).toBeInTheDocument();

        // Slice untuk item pertama
        const slicePertama = screen.getByTestId('pie-slice-j-1');
        expect(slicePertama).toBeInTheDocument();
        expect(slicePertama).toHaveAttribute('role', 'graphics-symbol');
        expect(slicePertama).toHaveAttribute(
            'aria-label',
            expect.stringContaining('Padi Ciherang'),
        );

        // Slice untuk Lainnya
        const sliceLainnya = screen.getByTestId('pie-slice-lainnya');
        expect(sliceLainnya).toBeInTheDocument();
    });

    it('menampilkan keadaan kosong saat tidak ada data hasil panen disetujui pada bulan terpilih', () => {
        const kosongJenis: JenisProdukTeratas = {
            total_kg: 0,
            lainnya_kg: 0,
            items: [],
        };

        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={kosongJenis}
                filters={{ tahun: 2026, bulan: 5 }}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        expect(
            screen.getByText('Belum ada hasil panen disetujui pada bulan ini.'),
        ).toBeInTheDocument();
        expect(screen.getByTestId('pie-chart-kosong')).toBeInTheDocument();
    });

    it('mengubah bulan pada pemilih periode memicu navigasi router dengan parameter baku dan partial reload', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={{ tahun: 2025, bulan: 3 }}
                tahunTersedia={[2026, 2025, 2024]}
            />,
        );

        const selectBulan = screen.getByLabelText('Pilih Bulan');
        fireEvent.change(selectBulan, { target: { value: '8' } }); // Pilih Agustus

        expect(mockRouterGet).toHaveBeenCalledTimes(1);
        expect(mockRouterGet).toHaveBeenCalledWith(
            '/statistik',
            expect.objectContaining({
                [PARAM_BULAN]: 8,
                [PARAM_TAHUN]: 2025,
            }),
            expect.objectContaining({
                preserveScroll: true,
                preserveState: true,
                replace: true,
                only: ['jenisProdukTeratas', 'ringkasan', 'filters'],
            }),
        );
    });

    it('tidak menuliskan nilai default tahun dan bulan ke query URL saat dipilih', () => {
        const defaultTahun = new Date().getFullYear();
        const defaultBulan = new Date().getMonth() + 1;

        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={{ tahun: defaultTahun, bulan: 1 }}
                tahunTersedia={[defaultTahun, defaultTahun - 1]}
            />,
        );

        const selectBulan = screen.getByLabelText('Pilih Bulan');
        // Ganti ke bulan default
        fireEvent.change(selectBulan, {
            target: { value: String(defaultBulan) },
        });

        expect(mockRouterGet).toHaveBeenCalledTimes(1);
        const queryDipanggil = mockRouterGet.mock.calls[0][1];
        // Karena tahun == default dan bulan == default, keduanya tidak boleh ada di query
        expect(queryDipanggil[PARAM_TAHUN]).toBeUndefined();
        expect(queryDipanggil[PARAM_BULAN]).toBeUndefined();
    });

    it('mendukung interaksi sorot dua arah antara baris tabel dan irisan diagram lingkaran', () => {
        render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        const barisPertama = screen.getByTestId('baris-jenis-j-1');
        const slicePertama = screen.getByTestId('pie-slice-j-1');
        const sliceKedua = screen.getByTestId('pie-slice-j-2');

        // Hover pada baris tabel pertama
        fireEvent.mouseEnter(barisPertama);
        expect(slicePertama).toHaveAttribute('opacity', '1');
        expect(sliceKedua).toHaveAttribute('opacity', '0.35');

        // Mouse leave
        fireEvent.mouseLeave(barisPertama);
        expect(slicePertama).toHaveAttribute('opacity', '1');
        expect(sliceKedua).toHaveAttribute('opacity', '1');

        // Hover pada slice diagram kedua
        fireEvent.mouseEnter(sliceKedua);
        expect(sliceKedua).toHaveAttribute('opacity', '1');
        expect(slicePertama).toHaveAttribute('opacity', '0.35');
    });

    it('tidak memiliki tautan keluar ke rute dashboard internal (kebocoran RBAC)', () => {
        const { container } = render(
            <StatistikIndex
                ringkasan={mockRingkasan}
                jenisProdukTeratas={mockJenisProdukTeratas}
                filters={mockFilters}
                tahunTersedia={mockTahunTersedia}
            />,
        );

        const allLinks = container.querySelectorAll('a');
        allLinks.forEach((link) => {
            const href = link.getAttribute('href') ?? '';
            expect(href).not.toContain('/dashboard');
        });
    });
});
