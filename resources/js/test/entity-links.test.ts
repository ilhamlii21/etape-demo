import { describe, expect, it } from 'vitest';
import { ENTITY_KIND } from '@/constants/entity-links';
import { resolveEntityLink } from '@/constants/entity-links';
import { USER_ROLES } from '@/constants/roles';

describe('resolveEntityLink', () => {
    it('mengirim id saja saat id entitas ada, tanpa kata kunci pencarian', () => {
        const link = resolveEntityLink(
            {
                kind: ENTITY_KIND.LAHAN,
                id: 'l-1',
                nama: 'Lahan Subur Makmur',
            },
            USER_ROLES.ADMIN_CHAPTER,
        );

        // `search` sengaja tidak ikut: halaman tujuan menyaring dengan pola OR,
        // sehingga entitas lain bernama sama akan ikut lolos ke daftar.
        expect(link?.href).toBe('/dashboard/lahan?id=l-1');
    });

    it('memakai kata kunci pencarian hanya bila entitas tidak punya id', () => {
        const link = resolveEntityLink(
            { kind: ENTITY_KIND.LAHAN, nama: 'Lahan Subur Makmur' },
            USER_ROLES.ADMIN_CHAPTER,
        );

        expect(link?.href).toBe('/dashboard/lahan?search=Lahan+Subur+Makmur');
    });

    it('mengarahkan bibit pohon ke halaman mandiri bibit pohon', () => {
        const link = resolveEntityLink(
            { kind: ENTITY_KIND.BIBIT_POHON, id: 'b-1' },
            USER_ROLES.PETANI,
        );

        expect(link?.href).toBe('/dashboard/bibit-pohon?id=b-1');
    });

    it('mengembalikan null bila entitas tidak punya id maupun nama', () => {
        expect(
            resolveEntityLink(
                { kind: ENTITY_KIND.LAHAN, id: null },
                USER_ROLES.ADMIN_PUSAT,
            ),
        ).toBeNull();
    });

    it('mengembalikan null saat tujuan alternatif dipakai tanpa id entitas', () => {
        // Ringkasan tidak punya daftar untuk dicari, jadi nama saja tidak cukup.
        expect(
            resolveEntityLink(
                { kind: ENTITY_KIND.LAHAN, nama: 'Lahan Subur' },
                USER_ROLES.PETANI,
            ),
        ).toBeNull();
    });

    it('mengembalikan null bila peran tidak berhak membuka halaman tujuan', () => {
        expect(
            resolveEntityLink(
                { kind: ENTITY_KIND.ADMIN, id: 'u-1' },
                USER_ROLES.ADMIN_PUSAT,
            ),
        ).toBeNull();
    });

    it('meloloskan seluruh peran bawahan untuk entitas lintas seksi', () => {
        [
            USER_ROLES.SUPER_ADMIN,
            USER_ROLES.ADMIN_PUSAT,
            USER_ROLES.PETANI,
        ].forEach((role) => {
            expect(
                resolveEntityLink(
                    { kind: ENTITY_KIND.SIKLUS_TANAM, id: 'p-1' },
                    role,
                )?.href,
            ).toBe('/dashboard/siklus-tanam?id=p-1');
        });
    });

    it('mengarahkan pesanan ke halaman pesanan untuk peran admin chapter ke atas', () => {
        const orderId = 'e28fa0b1-4f11-4f1a-b6d5-980123456789';
        [
            USER_ROLES.SUPER_ADMIN,
            USER_ROLES.ADMIN_PUSAT,
            USER_ROLES.ADMIN_CHAPTER,
        ].forEach((role) => {
            const link = resolveEntityLink(
                { kind: ENTITY_KIND.PESANAN, id: orderId },
                role,
            );
            expect(link?.href).toBe(`/dashboard/pesanan?id=${orderId}`);
            expect(link?.label).toBe('Buka pesanan terkait');
        });
    });

    it('mengembalikan null untuk pesanan bagi peran petani', () => {
        const link = resolveEntityLink(
            {
                kind: ENTITY_KIND.PESANAN,
                id: 'e28fa0b1-4f11-4f1a-b6d5-980123456789',
            },
            USER_ROLES.PETANI,
        );
        expect(link).toBeNull();
    });

    it('mengembalikan null bila pengguna belum terautentikasi', () => {
        expect(
            resolveEntityLink({ kind: ENTITY_KIND.SIKLUS_TANAM, id: 'p-1' }),
        ).toBeNull();
    });
});

describe('tujuan alternatif peran tanpa halaman sendiri', () => {
    it('mengarahkan petani ke seksi Lahan Ringkasan, bukan halaman Data Lahan', () => {
        const link = resolveEntityLink(
            { kind: ENTITY_KIND.LAHAN, id: 'l-1', nama: 'Lahan Subur' },
            USER_ROLES.PETANI,
        );

        expect(link?.href).toBe('/dashboard?id=l-1&tab=lahan');
    });

    it('tetap memakai halaman Data Lahan untuk peran berwenang', () => {
        const link = resolveEntityLink(
            { kind: ENTITY_KIND.LAHAN, id: 'l-1', nama: 'Lahan Subur' },
            USER_ROLES.ADMIN_CHAPTER,
        );

        expect(link?.href).toBe('/dashboard/lahan?id=l-1');
    });

    it('mengembalikan null saat peran tidak punya tujuan alternatif', () => {
        expect(
            resolveEntityLink(
                { kind: ENTITY_KIND.KECAMATAN, id: 'k-1' },
                USER_ROLES.PETANI,
            ),
        ).toBeNull();
    });
});
