import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isOffline, setAppBadge, submitOrQueue, vibrate } from '@/lib/pwa';

const post = vi.fn();
const enqueue = vi.fn().mockResolvedValue(undefined);

vi.mock('@inertiajs/react', () => ({
    router: {
        post: (...args: unknown[]) => post(...args),
    },
}));

vi.mock('@/lib/offline-queue', () => ({
    enqueue: (...args: unknown[]) => enqueue(...args),
    listQueue: vi.fn().mockResolvedValue([]),
    removeFromQueue: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('sonner', () => ({
    toast: { info: vi.fn() },
}));

/** Paksa nilai `navigator.onLine`; jsdom selalu melaporkan online. */
function setOnline(value: boolean): void {
    Object.defineProperty(navigator, 'onLine', {
        configurable: true,
        get: () => value,
    });
}

describe('pwa', () => {
    beforeEach(() => {
        post.mockClear();
        enqueue.mockClear();
        setOnline(true);
    });

    afterEach(() => {
        setOnline(true);
    });

    it('kirim langsung tanpa menyentuh antrean saat perangkat online', () => {
        const onSuccess = vi.fn();

        submitOrQueue(
            '/pengajuan/laporan-bibit',
            { bibit_id: 'b-1' },
            { label: 'Laporan Bibit', onSuccess, onError: vi.fn() },
        );

        expect(enqueue).not.toHaveBeenCalled();
        expect(post).toHaveBeenCalledTimes(1);
        expect(post.mock.calls[0][0]).toBe('/pengajuan/laporan-bibit');
        // onSuccess hanya dipanggil Inertia yang menentukan; helper tidak
        // boleh mengklaim sukses sebelum server menjawab.
        expect(onSuccess).not.toHaveBeenCalled();
    });

    it('antrekan laporan dan tetap panggil onSuccess saat offline', async () => {
        setOnline(false);

        const onSuccess = vi.fn();

        submitOrQueue(
            '/pengajuan/laporan-bibit',
            { bibit_id: 'b-1', tanggal_laporan: '2026-09-16' },
            { label: 'Laporan Bibit', onSuccess, onError: vi.fn() },
        );

        expect(isOffline()).toBe(true);
        expect(post).not.toHaveBeenCalled();
        expect(enqueue).toHaveBeenCalledTimes(1);
        expect(enqueue.mock.calls[0][0]).toMatchObject({
            label: 'Laporan Bibit',
            url: '/pengajuan/laporan-bibit',
            method: 'post',
            payload: { bibit_id: 'b-1', tanggal_laporan: '2026-09-16' },
        });
        // Drawer menutup dengan pesan antrean, bukan gagal.
        expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    it('tidak melempar bila API getar dan lencana tidak tersedia', () => {
        expect(() => vibrate()).not.toThrow();
        expect(() => setAppBadge(3)).not.toThrow();
        expect(() => setAppBadge(0)).not.toThrow();
    });
});
