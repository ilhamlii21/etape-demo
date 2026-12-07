import { usePage } from '@inertiajs/react';
import { X, Filter, RotateCcw, Check } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatKecamatan } from '@/lib/utils';
import type {
    ChapterPasar,
    Kecamatan,
    KategoriProduk,
} from '@/types/dashboard';

export interface FilterState {
    chapterId?: string;
    kecamatanId?: string;
    kategoriId?: string;
}

interface FilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (filters: FilterState) => void;
    onReset: () => void;
    currentFilters?: FilterState;
    initialFilters?: FilterState;
    chapters?: ChapterPasar[];
    kecamatans?: Kecamatan[];
    kategoriProduks?: KategoriProduk[];
}

function FilterModalContent({
    onClose,
    onApply,
    onReset,
    currentFilters,
    initialFilters,
    chapters: propChapters,
    kecamatans: propKecamatans,
    kategoriProduks: propKategori,
}: Omit<FilterModalProps, 'isOpen'>) {
    const page = usePage();
    const sharedMaster = page.props.master ?? {};

    const chapters: ChapterPasar[] =
        propChapters && propChapters.length > 0
            ? propChapters
            : sharedMaster.chapters || [];
    const kecamatans: Kecamatan[] =
        propKecamatans && propKecamatans.length > 0
            ? propKecamatans
            : sharedMaster.kecamatans || [];
    const kategoriProduks: KategoriProduk[] =
        propKategori && propKategori.length > 0
            ? propKategori
            : sharedMaster.kategoriProduks || [];

    const activeFilterState = currentFilters || initialFilters || {};

    const [selectedChapter, setSelectedChapter] = useState<string>(
        activeFilterState.chapterId || '',
    );
    const [selectedKecamatan, setSelectedKecamatan] = useState<string>(
        activeFilterState.kecamatanId || '',
    );
    const [selectedKategori, setSelectedKategori] = useState<string>(
        activeFilterState.kategoriId || '',
    );

    const availableKecamatans = selectedChapter
        ? kecamatans.filter((k) => k.chapter_pasar_id === selectedChapter)
        : kecamatans;

    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        onApply({
            chapterId: selectedChapter || undefined,
            kecamatanId: selectedKecamatan || undefined,
            kategoriId: selectedKategori || undefined,
        });
        onClose();
    };

    const handleReset = () => {
        setSelectedChapter('');
        setSelectedKecamatan('');
        setSelectedKategori('');
        onReset();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            {/* Backdrop Overlay */}
            <div
                className="fixed inset-0 animate-in bg-black/50 backdrop-blur-xs transition-opacity duration-150 fade-in"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal Card Box */}
            <div className="relative z-10 w-full max-w-[440px] animate-in overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-md duration-150 zoom-in-95 fade-in">
                {/* Modal Header */}
                <div className="flex h-14 items-center justify-between border-b border-border/80 bg-muted/30 px-5">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-7.5 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Filter className="size-4" />
                        </div>
                        <h3 className="text-sm font-bold text-foreground">
                            Saring Data
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        aria-label="Tutup"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Modal Form Body */}
                <form
                    onSubmit={handleApply}
                    className="flex flex-col gap-3.5 p-5"
                >
                    {/* 1. Filter Chapter Pasar */}
                    <div>
                        <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                            Chapter Pasar
                        </label>
                        <SearchableSelect
                            value={selectedChapter}
                            onChange={(val) => {
                                setSelectedChapter(val);
                                setSelectedKecamatan('');
                            }}
                            options={[
                                { value: '', label: 'Semua Chapter' },
                                ...chapters.map((c) => ({
                                    value: c.id,
                                    label: c.nama.startsWith('Chapter')
                                        ? c.nama
                                        : `Chapter ${c.nama}`,
                                })),
                            ]}
                            placeholder="Pilih chapter..."
                        />
                    </div>

                    {/* 2. Filter Kecamatan */}
                    <div>
                        <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                            Kecamatan
                        </label>
                        <SearchableSelect
                            value={selectedKecamatan}
                            onChange={(val) => setSelectedKecamatan(val)}
                            options={[
                                { value: '', label: 'Semua Kecamatan' },
                                ...availableKecamatans.map((k) => ({
                                    value: k.id,
                                    label: formatKecamatan(k.nama),
                                })),
                            ]}
                            placeholder="Pilih kecamatan..."
                        />
                    </div>

                    {/* 3. Filter Kategori Produk */}
                    <div>
                        <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                            Kategori Produk
                        </label>
                        <SearchableSelect
                            value={selectedKategori}
                            onChange={(val) => setSelectedKategori(val)}
                            options={[
                                { value: '', label: 'Semua Kategori' },
                                ...kategoriProduks.map((kat) => ({
                                    value: kat.id,
                                    label: kat.nama_kategori,
                                })),
                            ]}
                            placeholder="Pilih kategori produk..."
                        />
                    </div>

                    {/* Action Buttons Footer */}
                    <div className="mt-2 flex items-center justify-between border-t border-border/80 pt-3.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleReset}
                            className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                        >
                            <RotateCcw className="size-3.5" />
                            <span>Reset</span>
                        </Button>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onClose}
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <X className="size-3.5" />
                                <span>Batal</span>
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                            >
                                <Check className="size-3.5" />
                                <span>Terapkan</span>
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export function FilterModal(props: FilterModalProps) {
    if (!props.isOpen) {
        return null;
    }

    const activeFilterState =
        props.currentFilters || props.initialFilters || {};

    return (
        <FilterModalContent
            key={`${activeFilterState.chapterId || ''}-${activeFilterState.kecamatanId || ''}-${activeFilterState.kategoriId || ''}`}
            {...props}
        />
    );
}

export default FilterModal;
