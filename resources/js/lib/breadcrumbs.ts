import { APP_ROUTES } from '@/constants/routes';
import type { BreadcrumbItem } from '@/types/navigation';

export const BREADCRUMBS_STORAGE_KEY = 'etape_admin_breadcrumbs_history';

export interface BreadcrumbHistoryState {
    items: BreadcrumbItem[];
    currentIndex: number;
}

/**
 * Peta rute statis ke label baku sesuai docs/KAMUS_KOSAKATA.md Bab 3.
 */
const ROUTE_LABELS: Record<string, string> = {
    [APP_ROUTES.DASHBOARD]: 'Ringkasan',
    [APP_ROUTES.DASHBOARD_SIKLUS_TANAM]: 'Data Siklus Tanam',
    [APP_ROUTES.DASHBOARD_BIBIT_POHON]: 'Data Bibit Pohon',
    [APP_ROUTES.DASHBOARD_HASIL_PANEN]: 'Data Hasil Panen',
    [APP_ROUTES.DASHBOARD_CHAPTER_PASAR]: 'Data Chapter Pasar',
    [APP_ROUTES.DASHBOARD_KECAMATAN]: 'Data Kecamatan',
    [APP_ROUTES.DASHBOARD_BIDANG]: 'Data Bidang',
    [APP_ROUTES.DASHBOARD_SUB_BIDANG]: 'Data Sub Bidang',
    [APP_ROUTES.DASHBOARD_KATEGORI_PRODUK]: 'Data Kategori Produk',
    [APP_ROUTES.DASHBOARD_JENIS_PRODUK]: 'Data Jenis Produk',
    [APP_ROUTES.DASHBOARD_LAHAN]: 'Data Lahan',
    [APP_ROUTES.DASHBOARD_PETANI]: 'Data Petani Mitra',
    [APP_ROUTES.DASHBOARD_PELAPORAN]: 'Pusat Pelaporan',
    [APP_ROUTES.DASHBOARD_PRODUK_KATALOG]: 'Produk Katalog',
    [APP_ROUTES.DASHBOARD_PESANAN]: 'Data Pesanan',
    [APP_ROUTES.DASHBOARD_ADMIN]: 'Manajemen Admin',
    [APP_ROUTES.SETTINGS]: 'Pengaturan',
    [APP_ROUTES.SETTINGS_PROFILE]: 'Profil',
    [APP_ROUTES.SETTINGS_APPEARANCE]: 'Tema',
    [APP_ROUTES.SETTINGS_SECURITY]: 'Keamanan',
};

/**
 * Mengubah slug URL menjadi teks kapital per kata sebagai fallback.
 */
function humanizeSegment(segment: string): string {
    return segment
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function getHrefString(href: BreadcrumbItem['href']): string {
    return typeof href === 'string' ? href : (href.url ?? '');
}

/**
 * Mendapatkan judul label baku untuk path tertentu.
 */
export function getBreadcrumbTitleForPath(path: string): string {
    return (
        ROUTE_LABELS[path] ??
        (path.startsWith(`${APP_ROUTES.DASHBOARD}/`)
            ? humanizeSegment(path.slice(APP_ROUTES.DASHBOARD.length + 1))
            : path.startsWith(`${APP_ROUTES.SETTINGS}/`)
              ? humanizeSegment(path.slice(APP_ROUTES.SETTINGS.length + 1))
              : humanizeSegment(path.replace(/^\//, '')))
    );
}

/**
 * Mencari nama entitas di dalam props halaman berdasarkan target ID.
 */
function findNameInProps(
    props?: Record<string, unknown>,
    targetId?: string,
): string | null {
    if (!props || !targetId) {
        return null;
    }

    for (const value of Object.values(props)) {
        if (Array.isArray(value)) {
            for (const item of value) {
                if (
                    item &&
                    typeof item === 'object' &&
                    'id' in item &&
                    String(item.id) === targetId
                ) {
                    const record = item as Record<string, unknown>;
                    const candidate =
                        record.nama ??
                        record.nama_lahan ??
                        record.nama_petani ??
                        record.nama_kecamatan ??
                        record.nama_chapter ??
                        record.nama_jenis ??
                        record.nama_sub_bidang ??
                        record.nama_kategori ??
                        record.name ??
                        record.title;

                    if (typeof candidate === 'string' && candidate.trim()) {
                        return candidate.trim();
                    }
                }
            }
        }
    }

    return null;
}

/**
 * Mengekstrak label suffix penyaring jika ada filter entitas atau ID aktif pada URL.
 */
export function resolveEntityFilterLabel(
    url: string,
    pageProps?: Record<string, unknown>,
): string | null {
    const queryIndex = url.indexOf('?');

    if (queryIndex === -1) {
        return null;
    }

    const queryString = url.slice(queryIndex + 1).split('#')[0];
    const params = new URLSearchParams(queryString);
    const targetId = params.get('id');

    if (targetId) {
        const foundName = findNameInProps(pageProps, targetId);

        return foundName ?? 'Terfilter';
    }

    // Cek parameter filter entitas lain seperti chapter_pasar_id, kecamatan_id, dll
    for (const [key, value] of params.entries()) {
        if (key.endsWith('_id') && value) {
            const foundName = findNameInProps(pageProps, value);

            return foundName ?? 'Terfilter';
        }
    }

    return null;
}

/**
 * Menghasilkan judul breadcrumb lengkap dengan suffix penanda filter entitas bila aktif.
 */
export function getBreadcrumbTitleForUrl(
    url: string,
    pageProps?: Record<string, unknown>,
): string {
    const cleanPath =
        url.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    const baseTitle = getBreadcrumbTitleForPath(cleanPath);
    const filterSuffix = resolveEntityFilterLabel(url, pageProps);

    if (filterSuffix) {
        return `${baseTitle} (${filterSuffix})`;
    }

    return baseTitle;
}

/**
 * Menghasilkan susunan breadcrumb hierarkis berdasarkan URL aktif (fallback statis).
 */
export function getBreadcrumbsForUrl(pathname: string): BreadcrumbItem[] {
    const cleanPath =
        pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

    const ringkasanItem: BreadcrumbItem = {
        title: ROUTE_LABELS[APP_ROUTES.DASHBOARD] ?? 'Ringkasan',
        href: APP_ROUTES.DASHBOARD,
    };

    if (cleanPath === APP_ROUTES.DASHBOARD) {
        return [ringkasanItem];
    }

    if (cleanPath === APP_ROUTES.SETTINGS) {
        return [
            ringkasanItem,
            {
                title: ROUTE_LABELS[APP_ROUTES.SETTINGS] ?? 'Pengaturan',
                href: APP_ROUTES.SETTINGS,
            },
        ];
    }

    if (cleanPath.startsWith(`${APP_ROUTES.SETTINGS}/`)) {
        const subTitle =
            ROUTE_LABELS[cleanPath] ??
            humanizeSegment(cleanPath.slice(APP_ROUTES.SETTINGS.length + 1));

        return [
            ringkasanItem,
            {
                title: ROUTE_LABELS[APP_ROUTES.SETTINGS] ?? 'Pengaturan',
                href: APP_ROUTES.SETTINGS,
            },
            {
                title: subTitle,
                href: cleanPath,
            },
        ];
    }

    if (cleanPath.startsWith(`${APP_ROUTES.DASHBOARD}/`)) {
        const label =
            ROUTE_LABELS[cleanPath] ??
            humanizeSegment(cleanPath.slice(APP_ROUTES.DASHBOARD.length + 1));

        return [
            ringkasanItem,
            {
                title: label,
                href: cleanPath,
            },
        ];
    }

    if (ROUTE_LABELS[cleanPath]) {
        return [
            ringkasanItem,
            {
                title: ROUTE_LABELS[cleanPath],
                href: cleanPath,
            },
        ];
    }

    return [ringkasanItem];
}

/**
 * Mengelola transisi riwayat breadcrumb saat navigasi ke URL baru.
 */
export function navigateBreadcrumbHistory(
    url: string,
    state?: BreadcrumbHistoryState,
    pageProps?: Record<string, unknown>,
): BreadcrumbHistoryState {
    const cleanPath =
        url.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

    const ringkasanItem: BreadcrumbItem = {
        title: ROUTE_LABELS[APP_ROUTES.DASHBOARD] ?? 'Ringkasan',
        href: APP_ROUTES.DASHBOARD,
    };

    if (cleanPath === APP_ROUTES.DASHBOARD) {
        if (
            state?.items &&
            state.items.length > 0 &&
            getHrefString(state.items[0].href)
                .split('?')[0]
                .replace(/\/+$/, '') === APP_ROUTES.DASHBOARD
        ) {
            return {
                items: state.items,
                currentIndex: 0,
            };
        }

        return {
            items: [ringkasanItem],
            currentIndex: 0,
        };
    }

    let items = state?.items ? [...state.items] : [];
    let currentIndex = state?.currentIndex ?? 0;

    if (
        items.length === 0 ||
        getHrefString(items[0].href).split('?')[0].replace(/\/+$/, '') !==
            APP_ROUTES.DASHBOARD
    ) {
        items = [ringkasanItem];
        currentIndex = 0;
    }

    if (currentIndex < 0 || currentIndex >= items.length) {
        currentIndex = items.length - 1;
    }

    const currentItem = items[currentIndex];
    const currentClean =
        getHrefString(currentItem.href)
            .split('?')[0]
            .split('#')[0]
            .replace(/\/+$/, '') || '/';

    const newTitle = getBreadcrumbTitleForUrl(url, pageProps);

    // Bila halaman dan judul/status filter sama persis, cukup perbarui href
    if (currentClean === cleanPath && currentItem.title === newTitle) {
        items[currentIndex] = {
            ...currentItem,
            href: url,
        };

        return {
            items,
            currentIndex,
        };
    }

    // Status filter berubah atau halaman baru: maju terus (tambahkan langkah baru)
    const prunedItems = items.slice(0, currentIndex + 1);
    const newItem: BreadcrumbItem = {
        title: newTitle,
        href: url,
    };

    let nextItems = [...prunedItems, newItem];

    if (nextItems.length > 5) {
        nextItems = [ringkasanItem, ...nextItems.slice(nextItems.length - 4)];
    }

    return {
        items: nextItems,
        currentIndex: nextItems.length - 1,
    };
}

/**
 * Mengubah posisi aktif breadcrumb saat pengguna mengklik item sebelumnya atau item ke depan.
 */
export function jumpBreadcrumbHistoryIndex(
    index: number,
    state: BreadcrumbHistoryState,
): BreadcrumbHistoryState {
    if (index >= 0 && index < state.items.length) {
        return {
            items: state.items,
            currentIndex: index,
        };
    }

    return state;
}
