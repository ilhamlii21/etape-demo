import { useCallback, useState } from 'react';
import {
    BREADCRUMBS_STORAGE_KEY,
    getBreadcrumbsForUrl,
    jumpBreadcrumbHistoryIndex,
    navigateBreadcrumbHistory,
} from '@/lib/breadcrumbs';
import type { BreadcrumbHistoryState } from '@/lib/breadcrumbs';
import type { BreadcrumbItem } from '@/types/navigation';

function readStoredState(
    url: string,
    pageProps?: Record<string, unknown>,
): BreadcrumbHistoryState {
    if (typeof window === 'undefined') {
        const fallback = getBreadcrumbsForUrl(url);

        return {
            items: fallback,
            currentIndex: fallback.length - 1,
        };
    }

    try {
        const raw = window.sessionStorage.getItem(BREADCRUMBS_STORAGE_KEY);
        const parsed = raw
            ? (JSON.parse(raw) as BreadcrumbHistoryState)
            : undefined;
        const next = navigateBreadcrumbHistory(url, parsed, pageProps);

        window.sessionStorage.setItem(
            BREADCRUMBS_STORAGE_KEY,
            JSON.stringify(next),
        );

        return next;
    } catch {
        const fallback = getBreadcrumbsForUrl(url);

        return {
            items: fallback,
            currentIndex: fallback.length - 1,
        };
    }
}

/**
 * Hook untuk mengelola riwayat klik breadcrumbs dengan penunjuk aktif (history pointer).
 *
 * Merekam jalur navigasi pengguna; saat pengguna mengklik item sebelumnya di breadcrumbs,
 * item di depannya tetap dipertahankan dengan efek greyed out sampai pengguna berpindah
 * ke cabang navigasi baru yang menimpanya. Mendukung penanda saring entitas kontekstual.
 */
export function useBreadcrumbHistory(
    currentUrl: string,
    pageProps?: Record<string, unknown>,
    customBreadcrumbs?: BreadcrumbItem[],
): {
    breadcrumbs: BreadcrumbItem[];
    currentIndex: number;
    onItemClick: (index: number) => void;
} {
    const [state, setState] = useState<BreadcrumbHistoryState>(() =>
        readStoredState(currentUrl, pageProps),
    );
    const [prevUrl, setPrevUrl] = useState(currentUrl);

    if (currentUrl !== prevUrl) {
        setPrevUrl(currentUrl);
        const next = readStoredState(currentUrl, pageProps);
        setState(next);
    }

    const onItemClick = useCallback((index: number) => {
        if (typeof window === 'undefined') {
            return;
        }

        try {
            const raw = window.sessionStorage.getItem(BREADCRUMBS_STORAGE_KEY);
            const parsed = raw
                ? (JSON.parse(raw) as BreadcrumbHistoryState)
                : undefined;

            if (parsed) {
                const next = jumpBreadcrumbHistoryIndex(index, parsed);

                window.sessionStorage.setItem(
                    BREADCRUMBS_STORAGE_KEY,
                    JSON.stringify(next),
                );
                setState(next);
            }
        } catch {
            // Abaikan kegagalan storage
        }
    }, []);

    if (customBreadcrumbs) {
        return {
            breadcrumbs: customBreadcrumbs,
            currentIndex: customBreadcrumbs.length - 1,
            onItemClick,
        };
    }

    return {
        breadcrumbs: state.items,
        currentIndex: state.currentIndex,
        onItemClick,
    };
}
