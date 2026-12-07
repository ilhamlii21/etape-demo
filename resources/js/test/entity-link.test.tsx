import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EntityLink from '@/components/entity-link';
import { ENTITY_KIND } from '@/constants/entity-links';
import { USER_ROLES } from '@/constants/roles';

let currentRole: string = USER_ROLES.ADMIN_CHAPTER;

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
    usePage: () => ({ props: { auth: { user: { role: currentRole } } } }),
}));

describe('EntityLink', () => {
    beforeEach(() => {
        currentRole = USER_ROLES.ADMIN_CHAPTER;
    });

    it('merender tautan langsung berisi nama entitas', () => {
        render(
            <EntityLink kind={ENTITY_KIND.LAHAN} id="l-1" nama="Lahan Subur">
                Lahan Subur
            </EntityLink>,
        );

        const link = screen.getByRole('link', { name: 'Lahan Subur' });

        expect(link).toHaveAttribute('href', '/dashboard/lahan?id=l-1');
        expect(link).toHaveAttribute('title', 'Buka lahan terkait');
    });

    it('merender teks biasa bila entitas tidak punya id', () => {
        render(
            <EntityLink kind={ENTITY_KIND.LAHAN} id={null}>
                Lahan Subur
            </EntityLink>,
        );

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByText('Lahan Subur')).toBeInTheDocument();
    });

    it('merender teks biasa tanpa tautan bila peran tidak punya halaman tujuan', () => {
        currentRole = USER_ROLES.PETANI;

        render(
            <EntityLink kind={ENTITY_KIND.KECAMATAN} id="k-1" nama="Ajibarang">
                Kec. Ajibarang
            </EntityLink>,
        );

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByText('Kec. Ajibarang')).toBeInTheDocument();
    });

    it('mengarahkan petani ke Ringkasan saat entitas tidak punya halaman sendiri', () => {
        currentRole = USER_ROLES.PETANI;

        render(
            <EntityLink kind={ENTITY_KIND.LAHAN} id="l-1" nama="Lahan Subur">
                Lahan Subur
            </EntityLink>,
        );

        expect(
            screen.getByRole('link', { name: 'Lahan Subur' }),
        ).toHaveAttribute('href', '/dashboard?id=l-1&tab=lahan');
    });
});
