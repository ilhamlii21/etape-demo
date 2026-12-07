import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BibitPohonDetailDrawer } from '@/components/dashboard/bibit-pohon-detail-drawer';
import { USER_ROLES } from '@/constants/roles';
import type { BibitPohon, LaporanBibit, Lahan, User } from '@/types/dashboard';

// Tautan entitas membaca peran pengguna dari halaman Inertia; tanpa mock ini
// rincian bibit tidak dapat dirender di luar aplikasi.
let currentRole: string = USER_ROLES.ADMIN_CHAPTER;

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        ...props
    }: {
        href: string;
        children: ReactNode;
    }) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    usePage: () => ({ props: { auth: { user: { role: currentRole } } } }),
}));

const petani = {
    id: 'u-1',
    email: 'slamet@etape.test',
    nama: 'Slamet Riyadi',
    kelompok_tani: 'Tani Makmur',
} as User;

const lahan = {
    id: 'l-1',
    kecamatan_id: 'k-1',
    user_id: 'u-1',
    luas_lahan: 1200,
    status_lahan: 'aktif',
    nama_lahan: 'Lahan Subur Makmur',
    user: petani,
    kecamatan: {
        id: 'k-1',
        chapter_pasar_id: 'c-1',
        nama: 'Kecamatan Ajibarang',
        chapter_pasar: { id: 'c-1', nama: 'Chapter Ajibarang' },
    },
} as Lahan;

const laporanLama = {
    id: 'lb-1',
    pengajuan_id: 'p-1',
    lahan_id: 'l-1',
    bibit_id: 'b-1',
    tanggal_laporan: '2026-09-04',
    catatan: 'Daun baru tumbuh',
    pengajuan: { id: 'p-1', status: 'disetujui' },
} as LaporanBibit;

const laporanBaru = {
    id: 'lb-2',
    pengajuan_id: 'p-2',
    lahan_id: 'l-1',
    bibit_id: 'b-1',
    tanggal_laporan: '2026-09-10',
    pengajuan: { id: 'p-2', status: 'diajukan' },
} as LaporanBibit;

/**
 * Urutan relasi tidak dijamin backend; fixture sengaja menaruh laporan lama di
 * depan agar pengujian benar-benar menguji pengurutan di komponen.
 */
const bibit = {
    id: 'b-1',
    lahan_id: 'l-1',
    jenis_id: 'j-1',
    nama_jenis: 'Bibit Durian Bawor',
    status: 'disetujui',
    umur_bulan: 6,
    tinggi_bibit_cm: 45,
    stok_bibit: 300,
    created_at: '18 Sep 2026',
    lahan,
    jenis_produk: {
        id: 'j-1',
        kategori_produk_id: 'kp-1',
        nama_jenis: 'Durian Bawor',
        type: 'bibit_pohon',
        metode_perbanyakan: 'cangkok',
        kategori_produk: {
            id: 'kp-1',
            sub_bidang_id: 'sb-1',
            nama_kategori: 'Perkebunan',
        },
    },
    laporan_bibit: [laporanLama, laporanBaru],
} as BibitPohon;

describe('BibitPohonDetailDrawer', () => {
    beforeEach(() => {
        currentRole = USER_ROLES.ADMIN_CHAPTER;
    });

    it('menampilkan satuan Batang pada stok, bukan angka telanjang', () => {
        render(
            <BibitPohonDetailDrawer
                detailBibit={bibit}
                isPetani={false}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getByText('Batang')).toBeInTheDocument();
        expect(screen.getByText('cm')).toBeInTheDocument();
        expect(screen.getByText('Bulan')).toBeInTheDocument();
    });

    it('menjadikan nama lahan tautan aktif ke halaman lahan', () => {
        render(
            <BibitPohonDetailDrawer
                detailBibit={bibit}
                isPetani={false}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        const tautan = screen.getByRole('link', {
            name: /lahan subur makmur/i,
        });

        // `id` otoritatif: kata kunci pencarian tidak ikut, agar entitas lain
        // bernama sama tidak muncul di daftar halaman tujuan.
        expect(tautan).toHaveAttribute('href', '/dashboard/lahan?id=l-1');
    });

    it('mengurutkan riwayat laporan terbaru lebih dulu', () => {
        render(
            <BibitPohonDetailDrawer
                detailBibit={bibit}
                isPetani={false}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        const tanggal = screen
            .getAllByText(/2026-09-(04|10)/)
            .map((el) => el.textContent);

        expect(tanggal).toEqual(['2026-09-10', '2026-09-04']);
    });

    it('memakai label status verifikasi, bukan label stok', () => {
        render(
            <BibitPohonDetailDrawer
                detailBibit={bibit}
                isPetani={false}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getAllByText('Disetujui').length).toBeGreaterThan(0);
        // `Tersedia` hanya sah sebagai badge kesiapan tanam di kartu metrik,
        // bukan sebagai status baris (kamus bab 5.6).
        expect(screen.queryByText('Tersedia')).not.toBeInTheDocument();
        expect(screen.queryByText('Menunggu Panen')).not.toBeInTheDocument();
    });

    it('menampilkan aksi Laporan Bibit untuk petani, bukan aksi admin', () => {
        const onAjukanLaporan = vi.fn();

        render(
            <BibitPohonDetailDrawer
                detailBibit={bibit}
                isPetani
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
                onAjukanLaporan={onAjukanLaporan}
            />,
        );

        expect(screen.queryByText('Ubah Bibit Pohon')).not.toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /laporan bibit/i }),
        ).toBeInTheDocument();
    });
});
