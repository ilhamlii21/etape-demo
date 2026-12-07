import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import type { AntreanLaporan } from '@/lib/offline-queue';
import { enqueue, listQueue, removeFromQueue } from '@/lib/offline-queue';

/**
 * Fitur perangkat lapangan (DESIGN.md bab 6).
 *
 * Semuanya dijaga dengan pemeriksaan ketersediaan API dan no-op bila tidak ada,
 * karena halaman ini juga dirender di desktop dan di lingkungan uji jsdom.
 */

/** Benar bila perangkat sedang tanpa koneksi. */
export function isOffline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
}

type PayloadForm = AntreanLaporan['payload'];

interface SubmitOptions {
    /** Nama formulir untuk pesan antrean, mis. "Laporan Bibit". */
    label: string;
    onSuccess: () => void;
    onError: (errors: Record<string, string>) => void;
}

/**
 * Kirim form laporan; bila perangkat offline, simpan ke antrean lebih dulu.
 *
 * `onSuccess` tetap dipanggil pada jalur antrean supaya drawer menutup dengan
 * pesan "menunggu koneksi" alih-alih gagal dan membuang isian petani di lahan.
 */
export function submitOrQueue(
    url: string,
    payload: PayloadForm,
    options: SubmitOptions,
): void {
    if (isOffline()) {
        void enqueue({
            label: options.label,
            url,
            method: 'post',
            payload,
        }).then(requestBackgroundSync);

        toast.info(`${options.label} menunggu koneksi`, {
            description: 'Laporan terkirim otomatis begitu sinyal kembali.',
        });

        options.onSuccess();

        return;
    }

    router.post(url, payload, {
        preserveScroll: true,
        onSuccess: options.onSuccess,
        onError: options.onError,
    });
}

/** Pola getar singkat untuk konfirmasi aksi. Diam bila API tidak tersedia. */
export function vibrate(pattern: number | number[] = 12): void {
    if (typeof navigator === 'undefined' || !('vibrate' in navigator)) {
        return;
    }

    try {
        navigator.vibrate(pattern);
    } catch {
        // Sebagian peramban melempar bila getar diblokir kebijakan pengguna.
    }
}

/** Set angka lencana pada ikon aplikasi. Angka 0 menghapus lencana. */
export function setAppBadge(count: number): void {
    if (typeof navigator === 'undefined') {
        return;
    }

    if (count > 0) {
        void navigator.setAppBadge?.(count);

        return;
    }

    void navigator.clearAppBadge?.();
}

/** Daftarkan service worker. Hanya di produksi agar tidak mengganggu HMR. */
export function registerServiceWorker(): void {
    if (typeof window === 'undefined' || !import.meta.env.PROD) {
        return;
    }

    if (!('serviceWorker' in navigator)) {
        return;
    }

    navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
            // Periksa dan terapkan pembaruan service worker segera
            void registration.update();
        })
        .catch(() => {
            // Kegagalan registrasi tidak boleh menghentikan aplikasi.
        });
}

/**
 * Bersihkan cache data sesi pengguna di browser.
 * Dipanggil saat logout agar akun pengguna baru tidak melihat data sesi sebelumnya.
 */
export async function clearUserDataCache(): Promise<void> {
    if (typeof window === 'undefined') {
        return;
    }

    if ('caches' in window) {
        try {
            const keys = await window.caches.keys();
            await Promise.all(
                keys
                    .filter((key) => key.startsWith('etape-data'))
                    .map((key) => window.caches.delete(key)),
            );
        } catch {
            // Abaikan jika ditolak kebijakan peramban
        }
    }

    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
            type: 'CLEAR_USER_CACHE',
        });
    }
}

/**
 * Minta Background Sync saat ada antrean tertunda.
 *
 * API ini belum ada di semua peramban, jadi hasilnya boleh diabaikan: halaman
 * tetap memproses antrean sendiri saat `online`.
 */
export async function requestBackgroundSync(): Promise<void> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return;
    }

    const registration = await navigator.serviceWorker.ready.catch(() => null);

    // `SyncManager` belum ada di tipe DOM bawaan, jadi diperiksa secara manual.
    const sync = (
        registration as ServiceWorkerRegistration & {
            sync?: { register: (tag: string) => Promise<void> };
        }
    )?.sync;

    if (!sync) {
        return;
    }

    try {
        await sync.register('etape-sync-laporan');
    } catch {
        // Nama tag ditolak atau kuota habis; sinkronisasi manual tetap berjalan.
    }
}

/**
 * Kirim ulang seluruh antrean offline secara berurutan.
 *
 * Serial, bukan serentak: Inertia membatalkan kunjungan yang masih berjalan,
 * dan entri yang gagal tetap tinggal di antrean untuk dicoba lagi.
 */
export async function flushOfflineQueue(): Promise<number> {
    const queue = await listQueue();
    let terkirim = 0;

    for (const item of queue) {
        if (typeof item.id !== 'number') {
            continue;
        }

        const id = item.id;

        await new Promise<void>((resolve) => {
            const options = {
                preserveScroll: true,
                onSuccess: async () => {
                    await removeFromQueue(id);
                    terkirim += 1;
                    resolve();
                },
                onError: () => resolve(),
                onFinish: () => resolve(),
            };

            if (item.method === 'delete') {
                router.delete(item.url, options);

                return;
            }

            if (item.method === 'put') {
                router.put(item.url, item.payload, options);

                return;
            }

            router.post(item.url, item.payload, options);
        });
    }

    return terkirim;
}
