import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminDrawer } from '@/components/dashboard/forms/admin-drawer';
import type { User } from '@/types/dashboard';

const post = vi.fn();
const put = vi.fn();

let mockAuthUser: User = {
    id: 'user-super-1',
    nama: 'Super Admin Login',
    email: 'super@etape.com',
    role: 'super_admin',
    created_at: '2026-01-01',
};

vi.mock('@inertiajs/react', () => ({
    router: {
        post: (...args: unknown[]) => post(...args),
        put: (...args: unknown[]) => put(...args),
    },
    usePage: () => ({
        props: {
            auth: {
                user: mockAuthUser,
            },
            master: {
                chapters: [{ id: 'chap-1', nama: 'Chapter Purwokerto' }],
            },
        },
    }),
}));

vi.mock('@/routes/admin', () => ({
    store: { url: () => '/admin' },
    update: { url: (id: string) => `/admin/${id}` },
}));

describe('AdminDrawer', () => {
    beforeEach(() => {
        post.mockClear();
        put.mockClear();
        mockAuthUser = {
            id: 'user-super-1',
            nama: 'Super Admin Login',
            email: 'super@etape.com',
            role: 'super_admin',
            created_at: '2026-01-01',
        };
    });

    it('mempertahankan peran super_admin saat super admin memperbarui kata sandi', () => {
        const superAdminTarget: User = {
            id: 'user-super-2',
            nama: 'Super Admin Lain',
            email: 'super2@etape.com',
            role: 'super_admin',
            created_at: '2026-01-01',
        };

        render(
            <AdminDrawer
                isOpen={true}
                onClose={() => {}}
                admin={superAdminTarget}
            />,
        );

        const passwordInput = screen.getByPlaceholderText('••••••••');

        fireEvent.change(passwordInput, {
            target: { value: 'passwordBaru123' },
        });

        const submitBtn = screen.getByRole('button', {
            name: /Simpan Perubahan/i,
        });

        fireEvent.click(submitBtn);

        expect(put).toHaveBeenCalledTimes(1);

        const [url, payload] = put.mock.calls[0] as [
            string,
            Record<string, unknown>,
        ];

        expect(url).toBe('/admin/user-super-2');
        expect(payload.role).toBe('super_admin');
        expect(payload.password).toBe('passwordBaru123');
        expect(payload.chapter_pasar_id).toBeNull();
    });

    it('mengunci perubahan peran dan menampilkan keterangan saat mengedit akun sendiri', () => {
        render(
            <AdminDrawer
                isOpen={true}
                onClose={() => {}}
                admin={mockAuthUser}
            />,
        );

        expect(
            screen.getByText(
                /Peran akun Anda sendiri tidak dapat diubah dari formulir ini/i,
            ),
        ).toBeInTheDocument();

        const submitBtn = screen.getByRole('button', {
            name: /Simpan Perubahan/i,
        });

        fireEvent.click(submitBtn);

        expect(put).toHaveBeenCalledTimes(1);

        const [url, payload] = put.mock.calls[0] as [
            string,
            Record<string, unknown>,
        ];

        expect(url).toBe('/admin/user-super-1');
        expect(payload.role).toBe('super_admin');
    });
});
