/**
 * Antrean pengiriman laporan saat perangkat offline (DESIGN.md bab 6).
 *
 * Memakai IndexedDB native, tanpa paket `idb`/`dexie`: kebutuhan di sini hanya
 * satu object store sederhana, dan DESIGN.md melarang menambah dependensi berat
 * untuk itu. Kalau nanti butuh query kompleks atau migrasi skema, baru
 * pertimbangkan paket.
 *
 * ponytail: satu store datar tanpa indeks. Cukup sampai ratusan antrean;
 * tambahkan indeks pada `createdAt` bila perlu memangkas antrean lama.
 */

import type { FormDataConvertible } from '@inertiajs/core';

const DB_NAME = 'etape-offline';
const DB_VERSION = 1;
const STORE = 'antrean-laporan';

export interface AntreanLaporan {
    id?: number;
    /** Keterangan singkat untuk ditampilkan ke pengguna, mis. "Laporan Bibit". */
    label: string;
    url: string;
    method: 'post' | 'put' | 'delete';
    /** Memakai bentuk payload Inertia agar boleh memuat objek bersarang. */
    payload: Record<string, FormDataConvertible>;
    createdAt: number;
}

function isSupported(): boolean {
    return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE)) {
                db.createObjectStore(STORE, {
                    keyPath: 'id',
                    autoIncrement: true,
                });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/** Jalankan satu transaksi dan tunggu sampai selesai, bukan hanya saat request dibuat. */
function withStore<T>(
    mode: IDBTransactionMode,
    run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
    return openDb().then(
        (db) =>
            new Promise<T>((resolve, reject) => {
                const tx = db.transaction(STORE, mode);
                const request = run(tx.objectStore(STORE));

                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
                tx.oncomplete = () => db.close();
                tx.onabort = () => reject(tx.error);
            }),
    );
}

/** Tambahkan satu pengiriman yang tertunda ke antrean. */
export async function enqueue(
    item: Omit<AntreanLaporan, 'id' | 'createdAt'>,
): Promise<void> {
    if (!isSupported()) {
        return;
    }

    await withStore('readwrite', (store) =>
        store.add({ ...item, createdAt: Date.now() }),
    );
}

/** Seluruh antrean, terlama lebih dulu agar urutannya tetap seperti dikirim. */
export async function listQueue(): Promise<AntreanLaporan[]> {
    if (!isSupported()) {
        return [];
    }

    const all = await withStore<AntreanLaporan[]>('readonly', (store) =>
        store.getAll(),
    );

    return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function removeFromQueue(id: number): Promise<void> {
    if (!isSupported()) {
        return;
    }

    await withStore('readwrite', (store) => store.delete(id));
}

export async function clearQueue(): Promise<void> {
    if (!isSupported()) {
        return;
    }

    await withStore('readwrite', (store) => store.clear());
}

export async function countQueue(): Promise<number> {
    if (!isSupported()) {
        return 0;
    }

    return withStore<number>('readonly', (store) => store.count());
}
