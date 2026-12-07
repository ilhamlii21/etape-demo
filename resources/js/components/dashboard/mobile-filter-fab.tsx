import { SlidersHorizontal, Search, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import type { SearchableOption } from '@/components/ui/searchable-select';

export interface MobileFilterGroup {
    id: string;
    label: string;
    value: string;
    onChange: (val: string) => void;
    options: SearchableOption[];
    placeholder?: string;
}

interface MobileFilterFabProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    searchPlaceholder?: string;
    filters?: MobileFilterGroup[];
    sortBy?: string;
    onSortChange?: (sort: string) => void;
    sortOptions?: SearchableOption[];
    onReset?: () => void;
}

/**
 * MobileFilterFab - Floating Action Button & Bottom Sheet Filter untuk Layar Mobile (Bab 5 DESIGN.md).
 * Menggantikan toolbar desktop yang bertumpuk dengan FAB kompak di atas navbar bawah.
 */
export function MobileFilterFab({
    searchQuery,
    onSearchChange,
    searchPlaceholder = 'Cari data...',
    filters = [],
    sortBy,
    onSortChange,
    sortOptions = [],
    onReset,
}: MobileFilterFabProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Hitung berapa filter aktif
    const activeFilterCount =
        (searchQuery.trim() ? 1 : 0) +
        filters.filter(
            (f) => f.value && f.value !== 'all' && f.value !== 'Semua',
        ).length;

    return (
        <>
            {/* 1. Floating Action Pill di kanan bawah (Di atas bottom bar, proporsional dan ergonomis) */}
            <div className="fixed right-4 bottom-20 z-30 md:hidden">
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="flex h-10 items-center gap-2 rounded-full border border-border/90 bg-card/95 px-4 text-xs font-semibold text-foreground shadow-botanical-md backdrop-blur-md transition-all duration-150 active:scale-95"
                    aria-label="Buka Pencarian dan Filter"
                >
                    <SlidersHorizontal className="size-4 shrink-0 text-primary" />
                    <span>Cari & Filter</span>
                    {activeFilterCount > 0 && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground tabular-nums shadow-xs">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
            </div>

            {/* 2. SlideOverDrawer Bottom Sheet */}
            <SlideOverDrawer
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title="Pencarian & Filter"
                showBackButton={false}
                footer={
                    <div className="flex w-full items-center justify-between gap-2">
                        {onReset && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    onReset();
                                    onSearchChange('');
                                }}
                                className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <RotateCcw className="size-3" />
                                <span>Reset Filter</span>
                            </Button>
                        )}
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setIsOpen(false)}
                            className="ml-auto text-xs font-semibold"
                        >
                            Terapkan ({activeFilterCount})
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-4 text-xs">
                    {/* Input Pencarian */}
                    <div>
                        <label className="mb-1.5 block text-[11px] font-bold text-muted-foreground">
                            Pencarian Kata Kunci
                        </label>
                        <div className="relative flex h-9 w-full items-center">
                            <Search className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder={searchPlaceholder}
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>
                    </div>

                    {/* Filter Dropdowns */}
                    {filters.map((group) => (
                        <div key={group.id}>
                            <label className="mb-1.5 block text-[11px] font-bold text-muted-foreground">
                                {group.label}
                            </label>
                            <SearchableSelect
                                value={group.value}
                                onChange={group.onChange}
                                options={group.options}
                                placeholder={
                                    group.placeholder ||
                                    `Pilih ${group.label}...`
                                }
                                clearable={false}
                            />
                        </div>
                    ))}

                    {/* Sorting Dropdown */}
                    {sortBy && onSortChange && sortOptions.length > 0 && (
                        <div>
                            <label className="mb-1.5 block text-[11px] font-bold text-muted-foreground">
                                Urutan Data
                            </label>
                            <SearchableSelect
                                value={sortBy}
                                onChange={onSortChange}
                                options={sortOptions}
                                placeholder="Urutkan berdasarkan..."
                                clearable={false}
                            />
                        </div>
                    )}
                </div>
            </SlideOverDrawer>
        </>
    );
}

export default MobileFilterFab;
