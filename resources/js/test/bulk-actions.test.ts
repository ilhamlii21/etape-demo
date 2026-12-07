import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bulkSequential } from '@/lib/bulk-actions';

type Options = {
    onError?: () => void;
    onFinish?: () => void;
};

const del = vi.fn<(url: string, options: Options) => void>();
const post = vi.fn<(url: string, payload: unknown, options: Options) => void>();

vi.mock('@inertiajs/react', () => ({
    router: {
        delete: (url: string, options: Options) => del(url, options),
        post: (url: string, payload: unknown, options: Options) =>
            post(url, payload, options),
    },
}));

/** Selesaikan request ke-i, seolah Inertia selesai. */
function finish(index: number): void {
    del.mock.calls[index]?.[1].onFinish?.();
}

describe('bulkSequential', () => {
    beforeEach(() => {
        del.mockClear();
        post.mockClear();
    });

    it('menjalankan satu request per url secara berurutan', () => {
        bulkSequential('delete', ['/lahan/1', '/lahan/2', '/lahan/3']);

        // Hanya yang pertama jalan; sisanya menunggu onFinish.
        expect(del).toHaveBeenCalledTimes(1);
        expect(del.mock.calls[0][0]).toBe('/lahan/1');

        finish(0);
        expect(del).toHaveBeenCalledTimes(2);

        finish(1);
        expect(del).toHaveBeenCalledTimes(3);
        expect(del.mock.calls[2][0]).toBe('/lahan/3');
    });

    it('melaporkan url yang gagal tanpa menghentikan antrean', () => {
        const settled = vi.fn();

        bulkSequential('delete', ['/lahan/1', '/lahan/2'], settled);

        del.mock.calls[0][1].onError?.();
        finish(0);
        finish(1);

        expect(del).toHaveBeenCalledTimes(2);
        expect(settled).toHaveBeenCalledWith(['/lahan/1']);
    });

    it('memakai POST tanpa payload untuk penandaan setujui', () => {
        bulkSequential('post', ['/pengajuan/a/approve']);

        expect(post).toHaveBeenCalledTimes(1);
        expect(post.mock.calls[0][0]).toBe('/pengajuan/a/approve');
        expect(post.mock.calls[0][1]).toEqual({});
    });
});
