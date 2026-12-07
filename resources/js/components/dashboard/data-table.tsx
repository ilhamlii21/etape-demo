import {
    Search,
    Filter,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    X,
    Trash2,
} from 'lucide-react';
import React, {
    useState,
    useMemo,
    useRef,
    useCallback,
    useEffect,
    useLayoutEffect,
} from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

export interface TableColumn<T> {
    key: string;
    label: string;
    align?: 'left' | 'center' | 'right';
    width?: string;
    render?: (item: T, index: number) => React.ReactNode;
}

interface DataTableProps<T> {
    columns: TableColumn<T>[];
    data: T[];
    filterTabs?: string[];
    activeTab?: string;
    onTabChange?: (tab: string) => void;
    searchPlaceholder?: string;
    searchValue?: string;
    onSearchChange?: (val: string) => void;
    hideSearch?: boolean;
    onFilterClick?: () => void;
    hasActiveFilter?: boolean;
    onSortClick?: () => void;
    itemsPerPage?: number;
    actionsHeader?: React.ReactNode;
    emptyMessage?: string;
    enableSelection?: boolean;
    onBulkDelete?: (selectedIds: (string | number)[]) => void;
    getItemId?: (item: T) => string | number;
    /** Nomor halaman dari URL. Tanpa ini tabel memakai state internal. */
    page?: number;
    onPageChange?: (page: number) => void;
    /**
     * Id baris yang disorot dan digulir ke tampilan (parameter `id`, kamus
     * bab 16). Tabel ikut berpindah halaman sendiri bila barisnya ada di
     * halaman lain, sehingga deep-link tidak pernah mendarat di halaman kosong.
     */
    focusId?: string | null;
}

/**
 * DataTable - Komponen Tabel Presisi Utilitarian (Bab 4 & 7 DESIGN.md).
 * Kolom terkunci (table-fixed), zero scroll jumping, batch floating action bar,
 * range selection Shift+Click, dan tabular-nums.
 */
export function DataTable<T extends object>({
    columns,
    data,
    filterTabs,
    activeTab,
    onTabChange,
    searchPlaceholder = 'Cari data...',
    searchValue,
    onSearchChange,
    hideSearch = false,
    onFilterClick,
    hasActiveFilter = false,
    onSortClick,
    itemsPerPage = 10,
    actionsHeader,
    emptyMessage = 'Tidak ada data ditemukan.',
    enableSelection = false,
    onBulkDelete,
    page,
    onPageChange,
    focusId,
    getItemId = (item: T) =>
        ((item as Record<string, unknown>).id as string | number) ??
        JSON.stringify(item),
}: DataTableProps<T>) {
    const [internalPage, setInternalPage] = useState(1);
    const currentPage = page ?? internalPage;

    const goToPage = useCallback(
        (next: number) => {
            if (onPageChange) {
                onPageChange(next);
            } else {
                setInternalPage(next);
            }
        },
        [onPageChange],
    );

    const [internalSearch, setInternalSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string | number>>(
        new Set(),
    );
    const lastSelectedIndexRef = useRef<number | null>(null);

    // Scroll anchoring to completely eliminate scroll jump when entries shrink (DESIGN.md 4.D)
    const containerRef = useRef<HTMLDivElement>(null);
    const prevTopRef = useRef<number | null>(null);

    const anchorPosition = () => {
        if (containerRef.current && typeof window !== 'undefined') {
            prevTopRef.current =
                containerRef.current.getBoundingClientRect().top;
        }
    };

    useLayoutEffect(() => {
        if (
            prevTopRef.current !== null &&
            containerRef.current &&
            typeof window !== 'undefined'
        ) {
            const currentTop = containerRef.current.getBoundingClientRect().top;
            const diff = currentTop - prevTopRef.current;
            prevTopRef.current = null;

            if (Math.abs(diff) > 1) {
                window.scrollBy({ top: diff, behavior: 'instant' });
            }
        }
    });

    const query = searchValue !== undefined ? searchValue : internalSearch;

    // Setelah baris terhapus, `data` menyusut sementara `selectedIds` masih
    // memuat id yang sudah lenyap. Bar aksi dan modal konfirmasi menghitung
    // dari set ini, jadi tanpa pemangkasan jumlahnya bisa melebihi kenyataan.
    const dataKey = useMemo(
        () => data.map((item) => getItemId(item)).join('|'),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [data],
    );
    const [prevDataKey, setPrevDataKey] = useState(dataKey);

    if (dataKey !== prevDataKey) {
        setPrevDataKey(dataKey);

        const validIds = new Set(data.map((item) => getItemId(item)));
        const pruned = new Set(
            [...selectedIds].filter((id) => validIds.has(id)),
        );

        if (pruned.size !== selectedIds.size) {
            setSelectedIds(pruned);
        }
    }

    const handleSearch = (val: string) => {
        anchorPosition();

        if (onSearchChange) {
            onSearchChange(val);
        } else {
            setInternalSearch(val);
        }

        goToPage(1);
    };

    // Filter lokal pencarian jika onSearchChange tidak disuplai
    const filteredData = useMemo(() => {
        if (searchValue !== undefined || !query.trim()) {
            return data;
        }

        const q = query.toLowerCase();

        return data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(q),
            ),
        );
    }, [data, query, searchValue]);

    // Pagination calculations
    const totalItems = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedData = useMemo(
        () => filteredData.slice(startIndex, endIndex),
        [filteredData, startIndex, endIndex],
    );

    // Deep-link ke satu baris (parameter `id`, kamus bab 16). Barisnya bisa
    // berada di halaman mana pun, jadi tabel berpindah halaman sendiri sebelum
    // menyorot — tanpa ini tautan ke baris ke-20 mendarat di halaman kosong.
    const focusRowRef = useRef<HTMLTableRowElement>(null);
    const focusIndex = useMemo(() => {
        if (!focusId) {
            return -1;
        }

        return filteredData.findIndex((item) => getItemId(item) === focusId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [focusId, filteredData]);

    /**
     * Penjaga sekali-jalan per `focusId`.
     *
     * Kedua sisi perbandingan **wajib ternormalisasi sama**. Versi sebelumnya
     * menyimpan `focusId ?? null` lalu membandingkannya dengan `focusId` mentah;
     * tanpa prop `focusId` nilainya `undefined`, state tersimpan `null`, dan
     * `undefined !== null` selalu benar — penjaga tak pernah menutup, render
     * berputar tanpa henti, dan React melempar "Too many re-renders" yang
     * meruntuhkan seluruh pohon komponen (layar kosong).
     *
     * Sekali jalan juga berarti pengguna tetap bebas berpindah halaman setelah
     * baris target tersorot, alih-alih ditarik kembali ke halaman target terus.
     */
    const focusKey = focusId ?? null;
    const [appliedFocusId, setAppliedFocusId] = useState<string | null>(null);

    if (focusKey !== appliedFocusId) {
        setAppliedFocusId(focusKey);

        if (focusIndex >= 0) {
            const focusPage = Math.floor(focusIndex / itemsPerPage) + 1;

            if (focusPage !== currentPage) {
                // `setInternalPage` tidak dipakai langsung di sini karena pada
                // tabel terkendali perubahan harus ikut tercatat di URL agar
                // dapat dibagikan ulang.
                goToPage(focusPage);
            }
        }
    }

    useEffect(() => {
        if (focusIndex >= 0 && focusRowRef.current) {
            focusRowRef.current.scrollIntoView({
                block: 'center',
                behavior: 'smooth',
            });
        }
    }, [focusIndex, currentPage]);

    const paginationRange = useMemo<(number | 'ellipsis')[]>(() => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        if (currentPage <= 4) {
            return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
        }

        if (currentPage >= totalPages - 3) {
            return [
                1,
                'ellipsis',
                totalPages - 4,
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages,
            ];
        }

        return [
            1,
            'ellipsis',
            currentPage - 1,
            currentPage,
            currentPage + 1,
            'ellipsis',
            totalPages,
        ];
    }, [currentPage, totalPages]);

    // Multi-Select & Range Selection (Shift + Click)
    const handleSelectRow = useCallback(
        (id: string | number, index: number, event?: React.MouseEvent) => {
            setSelectedIds((prev) => {
                const next = new Set(prev);

                if (
                    event?.shiftKey &&
                    lastSelectedIndexRef.current !== null &&
                    lastSelectedIndexRef.current !== index
                ) {
                    const start = Math.min(lastSelectedIndexRef.current, index);
                    const end = Math.max(lastSelectedIndexRef.current, index);

                    for (let i = start; i <= end; i++) {
                        const item = paginatedData[i];

                        if (item) {
                            next.add(getItemId(item));
                        }
                    }
                } else {
                    if (next.has(id)) {
                        next.delete(id);
                    } else {
                        next.add(id);
                    }
                }

                lastSelectedIndexRef.current = index;

                return next;
            });
        },
        [paginatedData, getItemId],
    );

    const handleSelectAllVisible = () => {
        const visibleIds = paginatedData.map(getItemId);
        const allSelected = visibleIds.every((id) => selectedIds.has(id));

        setSelectedIds((prev) => {
            const next = new Set(prev);

            if (allSelected) {
                visibleIds.forEach((id) => next.delete(id));
            } else {
                visibleIds.forEach((id) => next.add(id));
            }

            return next;
        });
    };

    const isAllVisibleSelected =
        paginatedData.length > 0 &&
        paginatedData.every((item) => selectedIds.has(getItemId(item)));
    const hasAnySelection = selectedIds.size > 0;

    const hasHeaderControls =
        (filterTabs && filterTabs.length > 0) ||
        !hideSearch ||
        Boolean(onFilterClick) ||
        Boolean(onSortClick) ||
        Boolean(actionsHeader);

    return (
        <div
            ref={containerRef}
            className="relative flex w-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm transition-colors"
        >
            {/* Header Controls / Filter Tabs & Search & Filter Button */}
            {hasHeaderControls && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-muted/20 p-3 sm:px-4">
                    {/* Segmented Filter Tabs */}
                    {filterTabs && filterTabs.length > 0 ? (
                        <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-muted/50 p-0.5">
                            {filterTabs.map((tab) => {
                                const isActive = activeTab === tab;

                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => {
                                            anchorPosition();

                                            if (onTabChange) {
                                                onTabChange(tab);
                                            }

                                            goToPage(1);
                                        }}
                                        className={`rounded-md px-3 py-1 text-xs font-semibold transition-all duration-150 ${
                                            isActive
                                                ? 'bg-card text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {tab}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div />
                    )}

                    {/* Search & Action Controls */}
                    <div className="flex items-center gap-2">
                        {/* Search Input */}
                        {!hideSearch && (
                            <div className="relative w-52 sm:w-64 md:w-72">
                                <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    placeholder={searchPlaceholder}
                                    className="h-8 w-full rounded-lg border border-border/80 bg-card pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                                />
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => handleSearch('')}
                                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="size-3" />
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Filter Button */}
                        {onFilterClick && (
                            <button
                                type="button"
                                onClick={onFilterClick}
                                className={`relative flex size-8 items-center justify-center rounded-lg border transition-colors ${
                                    hasActiveFilter
                                        ? 'border-primary bg-primary/10 text-primary'
                                        : 'border-border/80 bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                                title="Filter Data"
                            >
                                <Filter className="size-3.5" />
                                {hasActiveFilter && (
                                    <span className="absolute -top-1 -right-1 size-2 rounded-full bg-primary" />
                                )}
                            </button>
                        )}

                        {/* Sort Button */}
                        {onSortClick && (
                            <button
                                type="button"
                                onClick={onSortClick}
                                className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                title="Urutkan Data"
                            >
                                <ArrowUpDown className="size-3.5" />
                            </button>
                        )}

                        {actionsHeader}
                    </div>
                </div>
            )}

            {/* Table Area (table-fixed + zero scroll-jump min-height) */}
            <div className="min-h-[460px] w-full overflow-x-auto">
                <table className="w-full min-w-[940px] table-fixed border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border/80 bg-muted/40">
                            {enableSelection && (
                                <th className="w-10 px-3 py-2 text-center">
                                    <Checkbox
                                        checked={isAllVisibleSelected}
                                        onCheckedChange={handleSelectAllVisible}
                                        aria-label="Pilih semua baris terlihat"
                                    />
                                </th>
                            )}
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    style={{ width: col.width }}
                                    className={`px-3 py-2 text-[11px] font-bold text-muted-foreground ${
                                        col.align === 'center'
                                            ? 'text-center'
                                            : col.align === 'right'
                                              ? 'text-right'
                                              : 'text-left'
                                    }`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60 transition-opacity duration-150">
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={
                                        columns.length +
                                        (enableSelection ? 1 : 0)
                                    }
                                    className="py-24 text-center text-xs text-muted-foreground"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((item, idx) => {
                                const id = getItemId(item);
                                const isSelected = selectedIds.has(id);
                                const isFocusTarget =
                                    focusId !== null &&
                                    focusId !== undefined &&
                                    id === focusId;

                                return (
                                    <tr
                                        key={id ?? idx}
                                        ref={
                                            isFocusTarget
                                                ? focusRowRef
                                                : undefined
                                        }
                                        className={`group transition-colors duration-100 ${
                                            isSelected
                                                ? 'bg-status-success/30 hover:bg-status-success/40'
                                                : 'hover:bg-muted/30'
                                        } ${isFocusTarget ? 'row-focus-flash' : ''}`}
                                    >
                                        {enableSelection && (
                                            <td className="w-10 px-3 py-2 text-center">
                                                <Checkbox
                                                    checked={isSelected}
                                                    onClick={(e) =>
                                                        handleSelectRow(
                                                            id,
                                                            idx,
                                                            e,
                                                        )
                                                    }
                                                    aria-label={`Pilih baris ${idx + 1}`}
                                                />
                                            </td>
                                        )}
                                        {columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className={`truncate px-3 py-2 text-xs text-foreground tabular-nums ${
                                                    col.align === 'center'
                                                        ? 'text-center'
                                                        : col.align === 'right'
                                                          ? 'text-right'
                                                          : 'text-left'
                                                }`}
                                            >
                                                {col.render
                                                    ? col.render(
                                                          item,
                                                          startIndex + idx,
                                                      )
                                                    : ((
                                                          item as Record<
                                                              string,
                                                              unknown
                                                          >
                                                      )[
                                                          col.key
                                                      ] as React.ReactNode)}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-muted/20 p-2.5 px-4 text-xs text-muted-foreground tabular-nums">
                <div className="flex items-center gap-1">
                    <span>Menampilkan</span>
                    <span className="font-semibold text-foreground">
                        {totalItems === 0 ? 0 : `${startIndex + 1}–${endIndex}`}
                    </span>
                    <span>dari</span>
                    <span className="font-semibold text-foreground">
                        {totalItems}
                    </span>
                    <span>data</span>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => {
                            anchorPosition();
                            goToPage(Math.max(1, currentPage - 1));
                        }}
                        className="flex size-7 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Halaman sebelumnya"
                    >
                        <ChevronLeft className="size-3.5" />
                    </button>

                    {paginationRange.map((pageNumber, idx) =>
                        pageNumber === 'ellipsis' ? (
                            <span
                                key={`ellipsis-${idx}`}
                                className="flex size-7 items-center justify-center text-xs text-muted-foreground select-none"
                            >
                                …
                            </span>
                        ) : (
                            <button
                                key={pageNumber}
                                type="button"
                                onClick={() => {
                                    anchorPosition();
                                    goToPage(pageNumber);
                                }}
                                className={`flex size-7 items-center justify-center rounded-md text-xs font-semibold transition-all ${
                                    currentPage === pageNumber
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                {pageNumber}
                            </button>
                        ),
                    )}

                    <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => {
                            anchorPosition();
                            goToPage(Math.min(totalPages, currentPage + 1));
                        }}
                        className="flex size-7 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Halaman berikutnya"
                    >
                        <ChevronRight className="size-3.5" />
                    </button>
                </div>
            </div>

            {/* Floating Batch Action Bar (Bab 4.A) */}
            {hasAnySelection && (
                <div className="sticky bottom-3 z-30 mx-auto mb-2 flex animate-in items-center gap-3 rounded-xl border border-border/80 bg-card/95 px-4 py-2 shadow-botanical-md backdrop-blur-md duration-150 fade-in slide-in-from-bottom-2">
                    <span className="text-xs font-semibold text-foreground tabular-nums">
                        {selectedIds.size} baris terpilih
                    </span>

                    <div className="h-4 w-px bg-border" />

                    <button
                        type="button"
                        onClick={() => setSelectedIds(new Set())}
                        className="text-xs text-muted-foreground hover:text-foreground"
                    >
                        Batal
                    </button>

                    {onBulkDelete && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                                onBulkDelete(Array.from(selectedIds))
                            }
                            className="h-7 gap-1.5 px-2.5 text-xs"
                        >
                            <Trash2 className="size-3" />
                            <span>Hapus Terpilih</span>
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

export default DataTable;
