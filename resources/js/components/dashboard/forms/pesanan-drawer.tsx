import { router } from '@inertiajs/react';
import {
    Check,
    Loader2,
    MapPin,
    Package,
    Plus,
    ShoppingBag,
    Trash2,
    X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cleanKecamatan } from '@/lib/utils';
import type { ProdukKatalog } from '@/types/dashboard';

export interface PesananDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    katalogTersedia: ProdukKatalog[];
}

export interface OrderItemRow {
    produk_katalog_id: string;
    jumlah: number;
}

/**
 * Membatasi jumlah pesanan terhadap stok yang tersedia.
 * Jika stok <= 0 mengembalikan 0.
 * Jika jumlah < 1 mengembalikan 1.
 * Jika jumlah > stok mengembalikan stok.
 */
export function clampJumlahTerhadapStok(jumlah: number, stok: number): number {
    const safeStok = Number.isFinite(stok) ? stok : 0;

    if (safeStok <= 0) {
        return 0;
    }

    const safeJumlah = Number.isFinite(jumlah) ? jumlah : 1;

    if (safeJumlah < 1) {
        return 1;
    }

    if (safeJumlah > safeStok) {
        return safeStok;
    }

    return safeJumlah;
}

/**
 * Menghitung ringkasan validitas, total kuantitas, dan total harga pesanan.
 */
export function hitungRingkasanPesanan(
    items: OrderItemRow[],
    katalogMap: Map<string, ProdukKatalog>,
): {
    totalItemValid: number;
    totalKuantitas: number;
    totalHarga: number;
    hasInvalidRow: boolean;
} {
    let totalItemValid = 0;
    let totalKuantitas = 0;
    let totalHarga = 0;
    let hasInvalidRow = items.length === 0;

    items.forEach((row) => {
        const produk = katalogMap.get(row.produk_katalog_id);

        if (!produk || row.jumlah < 1 || row.jumlah > produk.stok) {
            hasInvalidRow = true;

            return;
        }

        totalItemValid += 1;
        totalKuantitas += row.jumlah;
        totalHarga += row.jumlah * (produk.harga ?? 0);
    });

    return {
        totalItemValid,
        totalKuantitas,
        totalHarga,
        hasInvalidRow,
    };
}

function formatRupiah(value: number): string {
    return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

function getSatuanProduk(produk?: ProdukKatalog): string {
    return produk?.jenis_produk?.type === 'bibit_pohon' ? 'batang' : 'kg';
}

function PesananDrawerContent({
    isOpen,
    onClose,
    katalogTersedia,
}: PesananDrawerProps) {
    const [items, setItems] = useState<OrderItemRow[]>([
        { produk_katalog_id: '', jumlah: 1 },
    ]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const katalogMap = useMemo(() => {
        const map = new Map<string, ProdukKatalog>();

        katalogTersedia.forEach((item) => {
            if (item.stok > 0) {
                map.set(item.id, item);
            }
        });

        return map;
    }, [katalogTersedia]);

    const availableProducts = useMemo(
        () => katalogTersedia.filter((item) => item.stok > 0),
        [katalogTersedia],
    );

    const selectedProductIds = useMemo(
        () =>
            new Set(
                items
                    .map((item) => item.produk_katalog_id)
                    .filter((id) => Boolean(id)),
            ),
        [items],
    );

    const handleAddItem = () => {
        setItems((prev) => [...prev, { produk_katalog_id: '', jumlah: 1 }]);
    };

    const handleRemoveItem = (index: number) => {
        if (items.length <= 1) {
            return;
        }

        setItems((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleProductChange = (index: number, produkId: string) => {
        const produk = katalogMap.get(produkId);

        setItems((prev) => {
            const next = [...prev];
            const currentJumlah = next[index]?.jumlah ?? 1;
            const clampedJumlah = produk
                ? clampJumlahTerhadapStok(currentJumlah, produk.stok)
                : 1;

            next[index] = {
                produk_katalog_id: produkId,
                jumlah: clampedJumlah,
            };

            return next;
        });
    };

    const handleJumlahChange = (index: number, rawValue: string) => {
        const parsed = rawValue === '' ? 0 : Math.floor(Number(rawValue));

        setItems((prev) => {
            const next = [...prev];

            next[index] = {
                ...next[index],
                jumlah: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
            };

            return next;
        });
    };

    const summary = useMemo(() => {
        return hitungRingkasanPesanan(items, katalogMap);
    }, [items, katalogMap]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (summary.hasInvalidRow || isSubmitting) {
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        router.post(
            '/pesanan',
            {
                items: items.map((row) => ({
                    produk_katalog_id: row.produk_katalog_id,
                    jumlah: Number(row.jumlah),
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onClose();
                },
                onError: (errs) => {
                    setIsSubmitting(false);
                    setErrors(errs);
                },
            },
        );
    };

    const generalError =
        errors.items ||
        Object.entries(errors).find(([key]) => key.startsWith('items.'))?.[1];

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title="Tambah Pesanan"
            subtitle="Catat transaksi pemesanan produk katalog baru"
            width="w-full md:w-[500px]"
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <X className="size-3.5" />
                        <span>Batal</span>
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isSubmitting || summary.hasInvalidRow}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                            <Check className="size-3.5" />
                        )}
                        <span>Simpan Pesanan</span>
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {generalError ? (
                    <div className="rounded-lg border border-status-danger-border bg-status-danger/30 px-3 py-2 text-xs font-medium text-status-danger-foreground">
                        {generalError}
                    </div>
                ) : null}

                {availableProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border/80 bg-card p-6 text-center">
                        <Package className="size-7 text-muted-foreground" />
                        <p className="text-xs font-semibold text-foreground">
                            Belum ada produk katalog dengan stok tersedia.
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                            Tambahkan atau perbarui stok di menu Produk Katalog
                            terlebih dahulu.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Daftar Baris Item Pesanan */}
                        <div className="flex flex-col gap-3">
                            {items.map((row, index) => {
                                const produkTerpilih = katalogMap.get(
                                    row.produk_katalog_id,
                                );
                                const satuan = getSatuanProduk(produkTerpilih);
                                const hargaSatuan = produkTerpilih?.harga ?? 0;
                                const subtotal =
                                    produkTerpilih && row.jumlah > 0
                                        ? row.jumlah * hargaSatuan
                                        : 0;
                                const isOverStock = Boolean(
                                    produkTerpilih &&
                                    row.jumlah > produkTerpilih.stok,
                                );
                                const isUnderMin = Boolean(
                                    produkTerpilih && row.jumlah < 1,
                                );
                                const rowError =
                                    errors[
                                        `items.${index}.produk_katalog_id`
                                    ] || errors[`items.${index}.jumlah`];

                                const productOptions = availableProducts
                                    .filter(
                                        (p) =>
                                            p.id === row.produk_katalog_id ||
                                            !selectedProductIds.has(p.id),
                                    )
                                    .map((p) => {
                                        const kec = cleanKecamatan(
                                            p.kecamatan?.nama,
                                        );
                                        const unit = getSatuanProduk(p);

                                        return {
                                            value: p.id,
                                            label: `${p.jenis_produk?.nama_jenis || 'Produk'} — ${kec ? `Kec. ${kec}` : 'Semua Wilayah'} (Stok: ${p.stok.toLocaleString('id-ID')} ${unit} • ${formatRupiah(p.harga ?? 0)})`,
                                        };
                                    });

                                return (
                                    <div
                                        key={index}
                                        className="shadow-botanical-xs flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-3.5"
                                    >
                                        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                                            <span className="text-xs font-bold text-foreground">
                                                Produk #{index + 1}
                                            </span>
                                            {items.length > 1 ? (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleRemoveItem(index)
                                                    }
                                                    className="h-6.5 gap-1 px-2 text-[11px] font-medium text-muted-foreground hover:bg-status-danger hover:text-status-danger-foreground"
                                                    title="Hapus Baris"
                                                >
                                                    <Trash2 className="size-3" />
                                                    <span>Hapus Baris</span>
                                                </Button>
                                            ) : null}
                                        </div>

                                        {/* Pilihan Produk Katalog */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold text-foreground">
                                                Pilih Produk Katalog{' '}
                                                <span className="text-status-danger-foreground">
                                                    *
                                                </span>
                                            </label>
                                            <SearchableSelect
                                                value={row.produk_katalog_id}
                                                onChange={(val) =>
                                                    handleProductChange(
                                                        index,
                                                        val,
                                                    )
                                                }
                                                options={productOptions}
                                                placeholder="Pilih produk katalog tersedia..."
                                            />
                                        </div>

                                        {/* Info Produk Terpilih */}
                                        {produkTerpilih ? (
                                            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border/60 bg-muted/30 p-2.5 text-[11px]">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-muted-foreground">
                                                        Asal Kecamatan
                                                    </span>
                                                    <span className="flex items-center gap-1 font-semibold text-foreground">
                                                        <MapPin className="size-3 shrink-0 text-primary" />
                                                        <span className="truncate">
                                                            {cleanKecamatan(
                                                                produkTerpilih
                                                                    .kecamatan
                                                                    ?.nama,
                                                            )
                                                                ? `Kec. ${cleanKecamatan(produkTerpilih.kecamatan?.nama)}`
                                                                : 'Semua Wilayah'}
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="flex flex-col gap-0.5 tabular-nums">
                                                    <span className="text-muted-foreground">
                                                        Sisa Stok & Harga Satuan
                                                    </span>
                                                    <span className="font-semibold text-foreground">
                                                        {produkTerpilih.stok.toLocaleString(
                                                            'id-ID',
                                                        )}{' '}
                                                        {satuan} •{' '}
                                                        {formatRupiah(
                                                            hargaSatuan,
                                                        )}{' '}
                                                        / {satuan}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : null}

                                        {/* Input Jumlah & Subtotal */}
                                        <div className="grid grid-cols-2 items-end gap-3">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-xs font-semibold text-foreground">
                                                    Jumlah ({satuan}){' '}
                                                    <span className="text-status-danger-foreground">
                                                        *
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        max={
                                                            produkTerpilih?.stok ??
                                                            1
                                                        }
                                                        value={
                                                            row.jumlah === 0
                                                                ? ''
                                                                : row.jumlah
                                                        }
                                                        onChange={(e) =>
                                                            handleJumlahChange(
                                                                index,
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={
                                                            !produkTerpilih
                                                        }
                                                        placeholder="1"
                                                        className="h-9 w-full rounded-lg border border-border/80 bg-card pr-14 pl-3 text-xs text-foreground tabular-nums placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-60"
                                                        required
                                                    />
                                                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] font-medium text-muted-foreground">
                                                        {satuan}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-1 rounded-lg border border-border/60 bg-muted/20 px-3 py-1.5 text-right tabular-nums">
                                                <span className="text-[10px] font-medium text-muted-foreground">
                                                    Subtotal Baris
                                                </span>
                                                <span className="text-xs font-bold text-foreground">
                                                    {formatRupiah(subtotal)}
                                                </span>
                                            </div>
                                        </div>

                                        {isOverStock && produkTerpilih ? (
                                            <p className="text-[11px] font-medium text-status-danger-foreground tabular-nums">
                                                Jumlah melebihi sisa stok
                                                tersedia (maksimal{' '}
                                                {produkTerpilih.stok.toLocaleString(
                                                    'id-ID',
                                                )}{' '}
                                                {satuan}).
                                            </p>
                                        ) : null}

                                        {isUnderMin ? (
                                            <p className="text-[11px] font-medium text-status-danger-foreground">
                                                Jumlah minimal pemesanan adalah
                                                1 {satuan}.
                                            </p>
                                        ) : null}

                                        {rowError ? (
                                            <p className="text-[11px] font-medium text-status-danger-foreground">
                                                {rowError}
                                            </p>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Tombol Tambah Item Lain */}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAddItem}
                            disabled={
                                items.length >= availableProducts.length ||
                                isSubmitting
                            }
                            className="h-9 w-full gap-1.5 border-dashed border-border text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-muted/40"
                        >
                            <Plus className="size-3.5" />
                            <span>Tambah Item Lain</span>
                        </Button>

                        {/* Ringkasan Pesanan (Order Summary Box) */}
                        <div className="mt-1 flex flex-col gap-2.5 rounded-xl border border-primary/25 bg-primary/5 p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                                <ShoppingBag className="size-4 text-primary" />
                                <span>Ringkasan Pesanan</span>
                            </div>

                            <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2.5 text-xs tabular-nums">
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span>Total Jenis Produk</span>
                                    <span className="font-semibold text-foreground">
                                        {summary.totalItemValid.toLocaleString(
                                            'id-ID',
                                        )}{' '}
                                        Jenis Produk
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span>Total Kuantitas</span>
                                    <span className="font-semibold text-foreground">
                                        {summary.totalKuantitas.toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                </div>
                                <div className="mt-1 flex items-center justify-between border-t border-border/60 pt-2">
                                    <span className="text-xs font-bold text-foreground">
                                        Total Harga
                                    </span>
                                    <span className="text-base font-bold text-primary tabular-nums">
                                        {formatRupiah(summary.totalHarga)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </form>
        </SlideOverDrawer>
    );
}

export function PesananDrawer(props: PesananDrawerProps) {
    if (!props.isOpen) {
        return null;
    }

    return <PesananDrawerContent {...props} />;
}

export default PesananDrawer;
