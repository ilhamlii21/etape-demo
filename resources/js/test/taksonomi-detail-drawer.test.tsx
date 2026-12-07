import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TaksonomiDetailDrawer } from '@/components/dashboard/taksonomi-detail-drawer';
import { ENTITY_KIND } from '@/constants/entity-links';
import { USER_ROLES } from '@/constants/roles';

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

const dasar = {
    nama: 'Hortikultura',
    tingkat: 'Level 2 klasifikasi jenis produk',
    baris: [{ label: 'Induk Bidang', nilai: 'Pertanian' }],
};

describe('TaksonomiDetailDrawer', () => {
    it('tidak merender seksi turunan pada tingkat daun', () => {
        // Jenis Produk adalah level 4: tidak punya turunan di dalam klasifikasi.
        // Seksi turunan yang kosong akan menyiratkan ada data gagal dimuat.
        render(
            <TaksonomiDetailDrawer
                detail={{
                    ...dasar,
                    tingkat: 'Level 4 klasifikasi jenis produk',
                }}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getByText('Hortikultura')).toBeInTheDocument();
        expect(
            screen.queryByText(/Belum ada .* terhubung\./),
        ).not.toBeInTheDocument();
    });

    it('merender turunan sebagai tautan entitasnya', () => {
        render(
            <TaksonomiDetailDrawer
                detail={{
                    ...dasar,
                    turunan: {
                        label: 'Kategori Produk',
                        item: [
                            {
                                kind: ENTITY_KIND.KATEGORI_PRODUK,
                                id: 'k-1',
                                nama: 'Cabe',
                            },
                        ],
                    },
                }}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(screen.getByRole('link', { name: 'Cabe' })).toHaveAttribute(
            'href',
            '/dashboard/kategori-produk?id=k-1',
        );
    });

    it('menampilkan keadaan kosong saat turunan ada tapi belum terisi', () => {
        render(
            <TaksonomiDetailDrawer
                detail={{
                    ...dasar,
                    turunan: { label: 'Kategori Produk', item: [] },
                }}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(
            screen.getByText(/Belum ada kategori produk terhubung\./),
        ).toBeInTheDocument();
    });

    it('tidak merender apa pun tanpa entitas terpilih', () => {
        const { container } = render(
            <TaksonomiDetailDrawer
                detail={null}
                onClose={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
            />,
        );

        expect(container).toBeEmptyDOMElement();
    });
});
