import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    kategoriTersedia,
    subBidangTersedia,
} from '@/components/katalog/katalog-filter-sheet';
import {
    URUTAN_BAWAAN,
    OPSI_URUTAN,
} from '@/components/katalog/katalog-toolbar';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cleanKecamatan, cn } from '@/lib/utils';
import type { Bidang, ChapterPasar } from '@/types/dashboard';

const NILAI_SEMUA = 'all';

/**
 * Kolom pencarian katalog dengan pintasan keyboard `/`.
 */
export function KolomCariSidebar({
    nilaiAwal,
    onCari,
}: {
    nilaiAwal: string;
    onCari: (nilai: string) => void;
}) {
    const [lokal, setLokal] = useState(nilaiAwal);
    const [nilaiSebelumnya, setNilaiSebelumnya] = useState(nilaiAwal);
    const inputRef = useRef<HTMLInputElement>(null);

    if (nilaiAwal !== nilaiSebelumnya) {
        setNilaiSebelumnya(nilaiAwal);
        setLokal(nilaiAwal);
    }

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const tag = document.activeElement?.tagName.toLowerCase();
            const sedangKetik =
                tag === 'input' || tag === 'textarea' || tag === 'select';

            if (e.key === '/' && !sedangKetik) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onCari(lokal.trim());
            }}
            role="search"
            className="relative flex w-full items-center"
        >
            <label htmlFor="cari-katalog-sidebar" className="sr-only">
                Cari produk katalog...
            </label>

            <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                aria-hidden="true"
            />

            <input
                ref={inputRef}
                id="cari-katalog-sidebar"
                type="search"
                value={lokal}
                onChange={(e) => setLokal(e.target.value)}
                placeholder="Cari produk katalog... (/)"
                className="h-9 w-full rounded-lg border border-border/80 bg-card pr-14 pl-9 text-xs text-foreground transition-colors duration-150 placeholder:text-muted-foreground focus:border-primary/60 focus:outline-hidden"
            />

            {lokal ? (
                <button
                    type="button"
                    onClick={() => {
                        setLokal('');
                        onCari('');
                        inputRef.current?.focus();
                    }}
                    aria-label="Kosongkan pencarian"
                    className="touch-target absolute right-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                >
                    <X className="size-3.5" />
                </button>
            ) : (
                <kbd
                    className="pointer-events-none absolute right-2.5 hidden items-center rounded-md border border-border/70 bg-muted px-1.5 py-0.5 font-sans text-[10px] font-semibold text-muted-foreground sm:flex"
                    aria-hidden="true"
                >
                    /
                </kbd>
            )}
        </form>
    );
}

export interface KatalogSidebarProps {
    cari: string;
    onCari: (nilai: string) => void;
    urutan: string;
    onUrutkan: (nilai: string) => void;
    bidang: Bidang[];
    bidangAktif?: string;
    onPilihBidang: (id?: string) => void;
    filters: Record<string, string | undefined>;
    chapterPasar: ChapterPasar[];
    onUbah: (perubahan: Record<string, string | null>) => void;
    onReset: () => void;
    jumlahSaringAktif: number;
    className?: string;
}

/**
 * Panel Saring & Kendali sisi kiri untuk halaman katalog publik.
 * Mengikuti gaya desain dashboard admin: berdensitas tinggi, navigasi bersih,
 * dan menggunakan komponen form standar yang konsisten.
 */
export function KatalogSidebar({
    cari,
    onCari,
    urutan,
    onUrutkan,
    bidang,
    bidangAktif,
    onPilihBidang,
    filters,
    chapterPasar,
    onUbah,
    onReset,
    jumlahSaringAktif,
    className = '',
}: KatalogSidebarProps) {
    const daftarKecamatan = useMemo(() => {
        if (filters.chapter_pasar_id) {
            return (
                chapterPasar.find((cp) => cp.id === filters.chapter_pasar_id)
                    ?.kecamatan ?? []
            );
        }

        return chapterPasar.flatMap((cp) => cp.kecamatan ?? []);
    }, [chapterPasar, filters.chapter_pasar_id]);

    const daftarSubBidang = useMemo(
        () => subBidangTersedia(bidang, filters.bidang_id),
        [bidang, filters.bidang_id],
    );

    const daftarKategori = useMemo(
        () =>
            kategoriTersedia(bidang, filters.bidang_id, filters.sub_bidang_id),
        [bidang, filters.bidang_id, filters.sub_bidang_id],
    );

    return (
        <aside
            aria-label="Panel Saring dan Pencarian"
            className={cn(
                'flex flex-col gap-4 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm',
                className,
            )}
        >
            {/* 1. Header Panel */}
            <div className="flex h-8 items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4 shrink-0 text-primary" />
                    <h2 className="text-xs font-bold tracking-wider text-foreground uppercase">
                        Saring & Cari
                    </h2>
                    <span
                        className={cn(
                            'flex size-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary tabular-nums transition-opacity duration-150',
                            jumlahSaringAktif > 0
                                ? 'opacity-100'
                                : 'pointer-events-none opacity-0',
                        )}
                    >
                        {jumlahSaringAktif}
                    </span>
                </div>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onReset}
                    className={cn(
                        'h-7 gap-1 px-2 text-[11px] text-muted-foreground transition-opacity duration-150 hover:text-foreground',
                        jumlahSaringAktif > 0
                            ? 'opacity-100'
                            : 'pointer-events-none opacity-0',
                    )}
                >
                    <RotateCcw className="size-3" />
                    <span>Batal</span>
                </Button>
            </div>

            {/* 2. Kolom Pencarian */}
            <div className="flex flex-col gap-1.5">
                <label
                    htmlFor="cari-katalog-sidebar"
                    className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                    Pencarian
                </label>
                <KolomCariSidebar nilaiAwal={cari} onCari={onCari} />
            </div>

            {/* 3. Pengurutan */}
            <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
                <label className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Urutan Stok
                </label>
                <SearchableSelect
                    value={urutan || URUTAN_BAWAAN}
                    onChange={onUrutkan}
                    options={OPSI_URUTAN}
                    size="sm"
                    clearable={false}
                    placeholder="Urutkan"
                />
            </div>

            {/* 4. Saring Bidang (Navigasi Vertikal Gaya Dashboard Sidebar) */}
            <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
                <label className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Bidang Pertanian
                </label>
                <div
                    className="flex flex-col gap-0.5"
                    role="group"
                    aria-label="Saring Bidang"
                >
                    <button
                        type="button"
                        aria-pressed={!bidangAktif}
                        onClick={() => onPilihBidang(undefined)}
                        className={cn(
                            'flex h-8 w-full items-center justify-between rounded-lg px-2.5 text-left text-xs font-medium transition-colors duration-150',
                            !bidangAktif
                                ? 'bg-primary/10 font-semibold text-primary'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                    >
                        <span>Semua Bidang</span>
                    </button>

                    {bidang.map((b) => {
                        const aktif = bidangAktif === b.id;

                        return (
                            <button
                                key={b.id}
                                type="button"
                                aria-pressed={aktif}
                                onClick={() => onPilihBidang(b.id)}
                                className={cn(
                                    'flex h-8 w-full items-center justify-between rounded-lg px-2.5 text-left text-xs font-medium transition-colors duration-150',
                                    aktif
                                        ? 'bg-primary/10 font-semibold text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                <span className="truncate">
                                    {b.nama_bidang}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 5. Wilayah Pasokan (Chapter & Kecamatan) */}
            <div className="flex flex-col gap-2.5 border-t border-border/60 pt-3">
                <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Wilayah Pasokan
                </span>

                <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-muted-foreground">
                        Chapter Pasar
                    </span>
                    <SearchableSelect
                        value={filters.chapter_pasar_id || NILAI_SEMUA}
                        onChange={(val) =>
                            onUbah({
                                chapter_pasar_id:
                                    val === NILAI_SEMUA || !val ? null : val,
                                kecamatan_id: null,
                            })
                        }
                        options={[
                            {
                                value: NILAI_SEMUA,
                                label: 'Semua Chapter Pasar',
                            },
                            ...chapterPasar.map((cp) => ({
                                value: cp.id,
                                label: cp.nama,
                                sublabel: `${cp.kecamatan?.length ?? 0} Kecamatan`,
                            })),
                        ]}
                        size="sm"
                        clearable={false}
                        placeholder="Semua Chapter Pasar"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-muted-foreground">
                        Kecamatan
                    </span>
                    <SearchableSelect
                        value={filters.kecamatan_id || NILAI_SEMUA}
                        onChange={(val) =>
                            onUbah({
                                kecamatan_id:
                                    val === NILAI_SEMUA || !val ? null : val,
                            })
                        }
                        options={[
                            { value: NILAI_SEMUA, label: 'Semua Kecamatan' },
                            ...daftarKecamatan.map((k) => ({
                                value: k.id,
                                label: cleanKecamatan(k.nama),
                                sublabel: k.chapter_pasar?.nama,
                            })),
                        ]}
                        size="sm"
                        clearable={false}
                        placeholder="Semua Kecamatan"
                    />
                </div>
            </div>

            {/* 6. Sub Bidang & Kategori Produk */}
            {(daftarSubBidang.length > 0 || daftarKategori.length > 0) && (
                <div className="flex flex-col gap-2.5 border-t border-border/60 pt-3">
                    <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        Klasifikasi Produk
                    </span>

                    {daftarSubBidang.length > 0 && (
                        <div className="flex flex-col gap-1">
                            <span className="text-[11px] text-muted-foreground">
                                Sub Bidang
                            </span>
                            <SearchableSelect
                                value={filters.sub_bidang_id || NILAI_SEMUA}
                                onChange={(val) =>
                                    onUbah({
                                        sub_bidang_id:
                                            val === NILAI_SEMUA || !val
                                                ? null
                                                : val,
                                        kategori_produk_id: null,
                                    })
                                }
                                options={[
                                    {
                                        value: NILAI_SEMUA,
                                        label: 'Semua Sub Bidang',
                                    },
                                    ...daftarSubBidang.map((sb) => ({
                                        value: sb.id,
                                        label: sb.nama_sub_bidang,
                                    })),
                                ]}
                                size="sm"
                                clearable={false}
                                placeholder="Semua Sub Bidang"
                            />
                        </div>
                    )}

                    {daftarKategori.length > 0 && (
                        <div className="flex flex-col gap-1">
                            <span className="text-[11px] text-muted-foreground">
                                Kategori Produk
                            </span>
                            <SearchableSelect
                                value={
                                    filters.kategori_produk_id || NILAI_SEMUA
                                }
                                onChange={(val) =>
                                    onUbah({
                                        kategori_produk_id:
                                            val === NILAI_SEMUA || !val
                                                ? null
                                                : val,
                                    })
                                }
                                options={[
                                    {
                                        value: NILAI_SEMUA,
                                        label: 'Semua Kategori',
                                    },
                                    ...daftarKategori.map((k) => ({
                                        value: k.id,
                                        label: k.nama_kategori,
                                    })),
                                ]}
                                size="sm"
                                clearable={false}
                                placeholder="Semua Kategori"
                            />
                        </div>
                    )}
                </div>
            )}

            {/* 7. Tombol Reset Bawah (Terkunci Tingginya Agar Tidak Memicu Layout Shift) */}
            <div className="border-t border-border/60 pt-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onReset}
                    disabled={jumlahSaringAktif === 0}
                    className="w-full gap-2 text-xs transition-opacity duration-150 disabled:pointer-events-none disabled:opacity-40"
                >
                    <RotateCcw className="size-3.5" />
                    <span>Batal Saring</span>
                </Button>
            </div>
        </aside>
    );
}
