import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';

interface DataGridPaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    startIndex: number;
    endIndex: number;
    onPageChange?: (page: number) => void;
}

export function DataGridPagination({
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    onPageChange,
}: DataGridPaginationProps) {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-2.5 px-4 text-xs text-muted-foreground tabular-nums shadow-xs">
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
                    onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
                    className="flex size-7 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                    aria-label="Halaman sebelumnya"
                >
                    <ChevronLeft className="size-3.5" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                        <button
                            key={pageNum}
                            type="button"
                            onClick={() => onPageChange?.(pageNum)}
                            className={`flex size-7 items-center justify-center rounded-md text-xs font-semibold transition-all ${
                                currentPage === pageNum
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                        >
                            {pageNum}
                        </button>
                    ),
                )}

                <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                        onPageChange?.(Math.min(totalPages, currentPage + 1))
                    }
                    className="flex size-7 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                    aria-label="Halaman berikutnya"
                >
                    <ChevronRight className="size-3.5" />
                </button>
            </div>
        </div>
    );
}

export default DataGridPagination;
