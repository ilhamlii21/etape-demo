import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { APP_ROUTES } from '@/constants/routes';
import { useBreadcrumbHistory } from '@/hooks/use-breadcrumb-history';

describe('useBreadcrumbHistory', () => {
    beforeEach(() => {
        window.sessionStorage.clear();
    });

    it('menginisialisasi riwayat dari url saat ini', () => {
        const { result } = renderHook(() =>
            useBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN),
        );

        expect(result.current.breadcrumbs.map((b) => b.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
        ]);
        expect(result.current.currentIndex).toBe(1);
    });

    it('mempertahankan item forward saat onItemClick dipanggil (greyed out mode)', () => {
        const { result, rerender } = renderHook(
            ({ url }: { url: string }) => useBreadcrumbHistory(url),
            {
                initialProps: { url: APP_ROUTES.DASHBOARD_LAHAN as string },
            },
        );

        rerender({ url: APP_ROUTES.DASHBOARD_PETANI });
        rerender({ url: APP_ROUTES.DASHBOARD_SIKLUS_TANAM });

        expect(result.current.breadcrumbs.length).toBe(4);
        expect(result.current.currentIndex).toBe(3);

        // Pengguna klik breadcrumb item ke-1 (Data Lahan, index 1)
        act(() => {
            result.current.onItemClick(1);
        });

        // Breadcrumbs tetap memuat 4 item (item 2 dan 3 greyed out)
        expect(result.current.breadcrumbs.length).toBe(4);
        // Indeks aktif bergeser ke 1
        expect(result.current.currentIndex).toBe(1);

        // Bila pengguna menavigasi ke halaman lain (misal Data Kecamatan), item forward tertimpa
        rerender({ url: APP_ROUTES.DASHBOARD_KECAMATAN });

        expect(result.current.breadcrumbs.map((b) => b.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Kecamatan',
        ]);
        expect(result.current.currentIndex).toBe(2);
    });

    it('menyertakan nama entitas terfilter dari props saat navigasi dengan id', () => {
        const dummyProps = {
            petanis: [{ id: 'p-01', nama: 'Pak Sukardi' }],
        };

        const { result } = renderHook(() =>
            useBreadcrumbHistory('/dashboard/petani?id=p-01', dummyProps),
        );

        expect(result.current.breadcrumbs.map((b) => b.title)).toEqual([
            'Ringkasan',
            'Data Petani Mitra (Pak Sukardi)',
        ]);
    });

    it('memakai customBreadcrumbs bila disediakan langsung', () => {
        const custom = [{ title: 'Kustom', href: '/custom' }];
        const { result } = renderHook(() =>
            useBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, undefined, custom),
        );

        expect(result.current.breadcrumbs).toBe(custom);
        expect(result.current.currentIndex).toBe(0);
    });

    it('mempertahankan riwayat dan memindahkan pointer ke 0 saat kembali ke /dashboard', () => {
        const { result, rerender } = renderHook(
            ({ url }: { url: string }) => useBreadcrumbHistory(url),
            {
                initialProps: { url: APP_ROUTES.DASHBOARD as string },
            },
        );

        rerender({ url: APP_ROUTES.DASHBOARD_LAHAN });
        rerender({ url: APP_ROUTES.DASHBOARD_PETANI });

        expect(result.current.breadcrumbs.length).toBe(3);
        expect(result.current.currentIndex).toBe(2);

        // Kembali ke /dashboard
        rerender({ url: APP_ROUTES.DASHBOARD });

        expect(result.current.breadcrumbs.length).toBe(3);
        expect(result.current.currentIndex).toBe(0);
        expect(result.current.breadcrumbs.map((b) => b.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Petani Mitra',
        ]);
    });
});
