import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationDrawer } from '@/components/dashboard/notification-drawer';
import { USER_ROLES } from '@/constants/roles';
import type { NotificationItem } from '@/types/dashboard';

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

const notifikasi = {
    id: 'n-1',
    pengajuan_id: 'p-1',
    title: 'Laporan Panen',
    description: 'Slamet melaporkan realisasi panen',
    time_ago: '2 menit lalu',
    is_unread: true,
    type: 'laporan_panen',
    petani_id: 'u-1',
    petani_nama: 'Slamet Riyadi',
    chapter_pasar_id: 'c-1',
    chapter_nama: 'Chapter Banyumas',
    jenis_id: 'j-1',
    jenis_nama: 'Cabe Merah',
} as NotificationItem;

/**
 * Pusat Pelaporan dijaga `role:super_admin,admin_pusat,admin_chapter`. Petani
 * Mitra dilarang menerima tautan ke sana — bukan hanya disembunyikan labelnya,
 * melainkan tautannya tidak dirender sama sekali (kamus bab 16).
 */
describe('NotificationDrawer tanpa akses Pusat Pelaporan', () => {
    beforeEach(() => {
        currentRole = USER_ROLES.PETANI;
    });

    it('tidak merender tautan ke Pusat Pelaporan', () => {
        render(
            <NotificationDrawer
                isOpen={true}
                onClose={() => {}}
                notifications={[notifikasi]}
            />,
        );

        const tautan = screen
            .queryAllByRole('link')
            .map((el) => el.getAttribute('href'));

        expect(
            tautan.filter((href) => href?.includes('/dashboard/pelaporan')),
        ).toEqual([]);
    });

    it('mengarahkan tombol Tinjau ke Ringkasan, bukan Pusat Pelaporan', () => {
        render(
            <NotificationDrawer
                isOpen={true}
                onClose={() => {}}
                notifications={[notifikasi]}
            />,
        );

        // Tujuan alternatif dari registri: petani berhak atas pengajuannya
        // sendiri, tapi Pusat Pelaporan bukan halamannya.
        expect(
            screen.getByRole('link', { name: /Tinjau Laporan/ }),
        ).toHaveAttribute('href', '/dashboard?id=p-1&tab=pengajuan');
    });

    it('tidak merender pintasan Buka Pusat Pelaporan Lengkap', () => {
        render(
            <NotificationDrawer
                isOpen={true}
                onClose={() => {}}
                notifications={[notifikasi]}
            />,
        );

        expect(
            screen.queryByText('Buka Pusat Pelaporan Lengkap'),
        ).not.toBeInTheDocument();
    });

    it('tetap menampilkan isi notifikasi kepada petani', () => {
        render(
            <NotificationDrawer
                isOpen={true}
                onClose={() => {}}
                notifications={[notifikasi]}
            />,
        );

        expect(screen.getByText('Laporan Panen')).toBeInTheDocument();
        expect(screen.getByText('Slamet Riyadi')).toBeInTheDocument();
    });
});

describe('NotificationDrawer dengan akses Pusat Pelaporan', () => {
    beforeEach(() => {
        currentRole = USER_ROLES.ADMIN_CHAPTER;
    });

    it('merender tombol Tinjau Laporan yang menunjuk pengajuan terkait', () => {
        render(
            <NotificationDrawer
                isOpen={true}
                onClose={() => {}}
                notifications={[notifikasi]}
            />,
        );

        expect(
            screen.getByRole('link', { name: /Tinjau Laporan/ }),
        ).toHaveAttribute('href', '/dashboard/pelaporan?id=p-1');
    });
});
