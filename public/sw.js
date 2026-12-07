/**
 * Service Worker ETAPE BMS (DESIGN.md bab 6 - PWA).
 *
 * Dua tier:
 * 1. App shell — aset ber-hash di `/build/**`, gambar, font, dan ikon:
 *    cache-first, karena namanya berubah tiap build sehingga aman disimpan lama.
 * 2. Data operasional — permintaan Inertia (GET berheader `X-Inertia`):
 *    stale-while-revalidate, supaya daftar terakhir tetap terbaca saat sinyal
 *    hilang di lahan.
 *
 * Respons mutasi (POST/PUT/DELETE) tidak pernah di-cache: menyimpannya membuat
 * pengguna melihat hasil yang belum tentu tersimpan di server.
 */

const APP_SHELL_CACHE = 'etape-shell-v5';
const DATA_CACHE = 'etape-data-v2';
/** Batas umur data operasional saat offline; lebih tua dari ini dianggap basi. */
const DATA_MAX_AGE_MS = 24 * 60 * 60 * 1000;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(APP_SHELL_CACHE)
            .then((cache) =>
                cache.addAll([
                    '/',
                    '/katalog',
                    '/favicon.ico',
                    '/favicon.svg',
                    '/apple-touch-icon.png',
                    '/icon-192.png',
                    '/icon-512.png',
                    '/site.webmanifest',
                ]),
            )
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter(
                            (key) =>
                                key !== APP_SHELL_CACHE && key !== DATA_CACHE,
                        )
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

/** Aset statis dan berkas ber-hash yang aman diambil dari cache lebih dulu. */
function isAppShellAsset(url) {
    return (
        url.pathname.startsWith('/build/') ||
        url.pathname.startsWith('/images/') ||
        /\.(?:css|js|png|jpe?g|svg|webp|woff2?|ico)$/.test(url.pathname)
    );
}

/** Permintaan halaman Inertia, bukan aset. */
function isInertiaRequest(request, url) {
    return (
        request.method === 'GET' &&
        request.headers.get('X-Inertia') === 'true' &&
        !isAppShellAsset(url)
    );
}

async function cacheFirst(request) {
    const cache = await caches.open(APP_SHELL_CACHE);
    const cached = await cache.match(request);

    if (cached) {
        return cached;
    }

    const response = await fetch(request);

    if (response.ok) {
        await cache.put(request, response.clone());
    }

    return response;
}

/**
 * Permintaan data dinamis Inertia: Network-First.
 * Selalu ambil data segar dari server agar pergantian sesi/akun (mis. Petani -> Admin)
 * tidak menyajikan data atau hak akses akun sebelumnya.
 * Fallback ke cache hanya terjadi bila jaringan terputus (offline di lahan).
 */
async function networkFirst(request) {
    const cache = await caches.open(DATA_CACHE);

    try {
        const response = await fetch(request);

        if (response.ok) {
            const body = await response.clone().blob();
            const headers = new Headers(response.headers);
            headers.set('X-Cached-At', String(Date.now()));

            await cache.put(
                request,
                new Response(body, {
                    status: response.status,
                    statusText: response.statusText,
                    headers,
                }),
            );
        }

        return response;
    } catch {
        const cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        // Tanpa cache dan tanpa jaringan: katakan apa adanya, jangan menyajikan
        // payload tiruan yang bisa disalahartikan sebagai data server.
        return new Response('Data belum tersedia saat offline.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
    }
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Permintaan lintas origin diteruskan apa adanya.
    if (url.origin !== self.location.origin) {
        return;
    }

    if (isInertiaRequest(request, url)) {
        event.respondWith(networkFirst(request));

        return;
    }

    if (request.method === 'GET' && isAppShellAsset(url)) {
        event.respondWith(cacheFirst(request));

        return;
    }

    // Navigasi penuh saat offline: sajikan app shell agar aplikasi tetap tampil.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const cache = await caches.open(APP_SHELL_CACHE);
                // Halaman yang diminta dulu (mis. /katalog), baru beranda.
                const shell =
                    (await cache.match(request)) || (await cache.match('/'));

                return (
                    shell ||
                    new Response('Aplikasi sedang offline.', {
                        status: 503,
                        headers: {
                            'Content-Type': 'text/plain; charset=utf-8',
                        },
                    })
                );
            }),
        );
    }
});

/** Buang data operasional yang melewati batas umur. */
async function purgeStaleData() {
    const cache = await caches.open(DATA_CACHE);
    const requests = await cache.keys();
    const now = Date.now();

    await Promise.all(
        requests.map(async (request) => {
            const response = await cache.match(request);

            if (!response) {
                return;
            }

            const cachedAt = Number(response.headers.get('X-Cached-At') || 0);

            if (!cachedAt || now - cachedAt > DATA_MAX_AGE_MS) {
                await cache.delete(request);
            }
        }),
    );
}

self.addEventListener('message', (event) => {
    if (event.data?.type === 'PURGE_STALE_DATA') {
        event.waitUntil(purgeStaleData());
    } else if (event.data?.type === 'CLEAR_USER_CACHE') {
        event.waitUntil(caches.delete(DATA_CACHE));
    }
});

/**
 * Background Sync untuk antrean laporan offline.
 *
 * Worker tidak membentuk sendiri request Inertia-nya — bentuk payload hanya
 * diketahui halaman. Jadi worker membangunkan klien, dan klien memproses antrean.
 */
self.addEventListener('sync', (event) => {
    if (event.tag !== 'etape-sync-laporan') {
        return;
    }

    event.waitUntil(
        self.clients
            .matchAll({ type: 'window', includeUncontrolled: true })
            .then((clients) => {
                clients.forEach((client) =>
                    client.postMessage({ type: 'PROCESS_OFFLINE_QUEUE' }),
                );
            }),
    );
});
