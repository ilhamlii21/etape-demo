import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardParams } from '@/hooks/use-dashboard-params';

const get = vi.fn();
let currentUrl = '/dashboard/pelaporan';

vi.mock('@inertiajs/react', () => ({
    router: {
        get: (...args: unknown[]) => get(...args),
    },
    usePage: () => ({ url: currentUrl, props: {} }),
}));

describe('useDashboardParams', () => {
    beforeEach(() => {
        get.mockClear();
        currentUrl = '/dashboard/pelaporan';
    });

    it('membaca tab dan urutan dari query string', () => {
        currentUrl = '/dashboard/pelaporan?tab=Ditolak&sort=petani_asc';

        const { result } = renderHook(() => useDashboardParams());

        expect(result.current.urlTab).toBe('Ditolak');
        expect(result.current.urlSort).toBe('petani_asc');
    });

    it('mempertahankan parameter lain saat menulis tab dan urutan', () => {
        currentUrl = '/dashboard/pelaporan?id=abc&tab=Ditolak';

        const { result } = renderHook(() => useDashboardParams());

        act(() => {
            result.current.setUrlParams({ tab: 'Selesai', sort: 'waktu_asc' });
        });

        expect(get).toHaveBeenCalledTimes(1);

        const [url, , options] = get.mock.calls[0] as [
            string,
            unknown,
            Record<string, unknown>,
        ];

        expect(url).toBe(
            '/dashboard/pelaporan?id=abc&tab=Selesai&sort=waktu_asc',
        );
        // preserveState wajib: tanpa itu pilihan filter lokal ikut tereset.
        expect(options).toMatchObject({
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    });

    it('membuang parameter yang diisi nilai kosong tanpa mengganggu yang lain', () => {
        currentUrl = '/dashboard/pelaporan?id=abc&tab=Selesai&sort=waktu_asc';

        const { result } = renderHook(() => useDashboardParams());

        act(() => {
            result.current.setUrlParams({ sort: null });
        });

        expect((get.mock.calls[0] as [string])[0]).toBe(
            '/dashboard/pelaporan?id=abc&tab=Selesai',
        );
    });

    it('membuang seluruh query string bila semua parameter dihapus', () => {
        currentUrl = '/dashboard/pelaporan?tab=Selesai';

        const { result } = renderHook(() => useDashboardParams());

        act(() => {
            result.current.setUrlParams({ tab: null });
        });

        expect((get.mock.calls[0] as [string])[0]).toBe('/dashboard/pelaporan');
    });
});
