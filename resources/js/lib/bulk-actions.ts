import { router } from '@inertiajs/react';

/**
 * Jalankan sederet mutasi terhadap endpoint satuan yang sudah ada, satu per satu.
 *
 * ponytail: serial dan satu request per entitas, karena backend belum menyediakan
 * endpoint massal dan tidak ada REST API untuk batch. Pindahkan ke endpoint massal
 * begitu operasi rutin melewati ~50 baris. Rantai `onFinish` dipakai karena
 * `router.*` tidak mengembalikan Promise; menembakkan semuanya sekaligus akan
 * saling membatalkan kunjungan Inertia.
 *
 * Kegagalan dikumpulkan, bukan menghentikan antrean: satu id bermasalah tidak
 * boleh membatalkan sisanya.
 */
export function bulkSequential(
    method: 'delete' | 'post',
    urls: string[],
    onSettled?: (failedUrls: string[]) => void,
): void {
    const failed: string[] = [];

    const step = (index: number): void => {
        if (index >= urls.length) {
            onSettled?.(failed);

            return;
        }

        const url = urls[index];
        const options = {
            preserveScroll: true,
            preserveState: true,
            onError: () => failed.push(url),
            onFinish: () => step(index + 1),
        };

        if (method === 'delete') {
            router.delete(url, options);
        } else {
            router.post(url, {}, options);
        }
    };

    step(0);
}

export default bulkSequential;
