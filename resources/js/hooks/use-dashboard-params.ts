import { router, usePage } from '@inertiajs/react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
    PARAM_FOCUS,
    PARAM_ID,
    PARAM_PAGE,
    PARAM_SEARCH,
    PARAM_SORT,
    PARAM_TAB,
} from '@/constants/params';
import type { TableControlParams } from '@/types/ui';

export interface UseDashboardParamsOptions {
    defaultViewMode?: 'table' | 'grid';
}

export function useDashboardParams(options: UseDashboardParamsOptions = {}) {
    const { defaultViewMode = 'table' } = options;
    const page = usePage();

    const urlParams = useMemo(() => {
        try {
            return new URL(page.url, 'http://localhost').searchParams;
        } catch {
            return new URLSearchParams();
        }
    }, [page.url]);

    const urlSearch = urlParams.get(PARAM_SEARCH) || '';
    const urlId = urlParams.get(PARAM_ID);
    const urlTab = urlParams.get(PARAM_TAB);
    const urlSort = urlParams.get(PARAM_SORT);
    const urlPage = Number(urlParams.get(PARAM_PAGE)) || 1;

    /**
     * Tulis state filter ke query string tanpa refetch penuh.
     *
     * `preserveState: true` wajib: tanpa itu Inertia melepas state komponen dan
     * pilihan filter lokal ikut tereset. Nilai null/'' menghapus parameternya.
     */
    const setUrlParams = useCallback(
        (partial: Record<string, string | null>) => {
            const next = new URLSearchParams(urlParams);

            Object.entries(partial).forEach(([key, value]) => {
                if (value === null || value === '') {
                    next.delete(key);
                } else {
                    next.set(key, value);
                }
            });

            const query = next.toString();
            const base = page.url.split('?')[0];

            router.get(
                query ? `${base}?${query}` : base,
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        },
        [urlParams, page.url],
    );

    const [viewMode, setViewMode] = useState<'table' | 'grid'>(defaultViewMode);
    const [searchQuery, setSearchQuery] = useState(urlSearch);
    const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

    if (urlSearch !== prevUrlSearch) {
        setPrevUrlSearch(urlSearch);
        setSearchQuery(urlSearch);
    }

    const [highlightEdit, setHighlightEdit] = useState(
        () => urlParams.get('focus') === PARAM_FOCUS.UBAH,
    );

    useEffect(() => {
        if (highlightEdit) {
            const timer = setTimeout(() => setHighlightEdit(false), 1800);

            return () => clearTimeout(timer);
        }
    }, [highlightEdit]);

    /**
     * Nomor halaman dikembalikan ke 1 saat nilainya default, agar URL tidak
     * menyimpan `page=1` yang tidak bermakna (kamus bab 16).
     */
    const setUrlPage = useCallback(
        (next: number) => {
            setUrlParams({
                [PARAM_PAGE]: next <= 1 ? null : String(next),
            });
        },
        [setUrlParams],
    );

    /**
     * Kendali tabel siap sebar: `<DataTable {...tableParams} />`.
     *
     * `focusId` membawa parameter `id` (kamus bab 16) agar tabel menyorot dan
     * menggulir ke baris target, bukan sekadar menampilkan daftarnya.
     */
    const tableParams: TableControlParams = useMemo(
        () => ({
            page: urlPage,
            onPageChange: setUrlPage,
            focusId: urlId,
        }),
        [urlPage, setUrlPage, urlId],
    );

    return {
        urlParams,
        urlSearch,
        urlId,
        urlTab,
        urlSort,
        urlPage,
        setUrlParams,
        tableParams,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        highlightEdit,
    };
}

export default useDashboardParams;
