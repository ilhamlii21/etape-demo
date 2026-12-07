import React from 'react';
import { formatBerat } from '@/lib/format-berat';
import { WARNA_LAINNYA, WARNA_PIE_10 } from '@/lib/pie-chart';
import type { ItemJenisProdukTeratas } from '@/types/statistik';

interface TabelJenisProdukProps {
    items: ItemJenisProdukTeratas[];
    totalKg: number;
    lainnyaKg?: number;
    sorotId?: string | null;
    onSorot?: (id: string | null) => void;
    className?: string;
}

/**
 * Tabel representasi tabular 10 Jenis Produk Teratas.
 * Memuat swatch warna, peringkat, nama jenis produk, total panen terformat, dan porsi persen.
 */
export function TabelJenisProduk({
    items,
    totalKg,
    lainnyaKg = 0,
    sorotId,
    onSorot,
    className = '',
}: TabelJenisProdukProps) {
    const adaData = totalKg > 0 && (items.length > 0 || lainnyaKg > 0);

    const hitungPorsiPersen = (kg: number): string => {
        if (totalKg <= 0) {
            return '0,0%';
        }

        const pct = (kg / totalKg) * 100;

        return `${pct.toLocaleString('id-ID', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
        })}%`;
    };

    return (
        <div
            className={`w-full overflow-hidden rounded-lg border border-border/70 ${className}`}
        >
            <table className="w-full text-left text-sm">
                <caption className="sr-only">
                    Daftar 10 jenis produk teratas berdasarkan hasil panen
                    disetujui
                </caption>
                <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold text-muted-foreground">
                    <tr>
                        <th scope="col" className="w-12 px-3 py-3 text-center">
                            #
                        </th>
                        <th scope="col" className="px-3 py-3">
                            Jenis Produk
                        </th>
                        <th scope="col" className="px-3 py-3 text-right">
                            Panen
                        </th>
                        <th scope="col" className="px-3 py-3 text-right">
                            Porsi (%)
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border/60 bg-card">
                    {!adaData ? (
                        <tr>
                            <td
                                colSpan={4}
                                className="px-4 py-12 text-center text-sm text-muted-foreground"
                            >
                                Belum ada hasil panen disetujui pada bulan ini.
                            </td>
                        </tr>
                    ) : (
                        <>
                            {items.map((item, index) => {
                                const warna =
                                    WARNA_PIE_10[index % WARNA_PIE_10.length];
                                const isSorot = sorotId === item.jenis_id;

                                return (
                                    <tr
                                        key={item.jenis_id}
                                        data-testid={`baris-jenis-${item.jenis_id}`}
                                        tabIndex={0}
                                        onMouseEnter={() =>
                                            onSorot?.(item.jenis_id)
                                        }
                                        onMouseLeave={() => onSorot?.(null)}
                                        onFocus={() => onSorot?.(item.jenis_id)}
                                        onBlur={() => onSorot?.(null)}
                                        className={`cursor-default transition-colors duration-150 outline-none ${
                                            isSorot
                                                ? 'bg-primary/10'
                                                : 'hover:bg-muted/40'
                                        }`}
                                    >
                                        <td className="px-3 py-2.5 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <span
                                                    className="inline-block size-2.5 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor: warna,
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {item.peringkat}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 font-medium text-foreground">
                                            {item.nama_jenis}
                                        </td>
                                        <td className="px-3 py-2.5 text-right font-medium text-foreground tabular-nums">
                                            {formatBerat(item.total_kg)}
                                        </td>
                                        <td className="px-3 py-2.5 text-right text-muted-foreground tabular-nums">
                                            {hitungPorsiPersen(item.total_kg)}
                                        </td>
                                    </tr>
                                );
                            })}

                            {lainnyaKg > 0 && (
                                <tr
                                    key="lainnya"
                                    data-testid="baris-jenis-lainnya"
                                    tabIndex={0}
                                    onMouseEnter={() => onSorot?.('lainnya')}
                                    onMouseLeave={() => onSorot?.(null)}
                                    onFocus={() => onSorot?.('lainnya')}
                                    onBlur={() => onSorot?.(null)}
                                    className={`cursor-default transition-colors duration-150 outline-none ${
                                        sorotId === 'lainnya'
                                            ? 'bg-primary/10'
                                            : 'hover:bg-muted/40'
                                    }`}
                                >
                                    <td className="px-3 py-2.5 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <span
                                                className="inline-block size-2.5 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        WARNA_LAINNYA,
                                                }}
                                                aria-hidden="true"
                                            />
                                            <span className="text-xs font-medium text-muted-foreground">
                                                -
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5 font-medium text-muted-foreground italic">
                                        Lainnya
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-medium text-foreground tabular-nums">
                                        {formatBerat(lainnyaKg)}
                                    </td>
                                    <td className="px-3 py-2.5 text-right text-muted-foreground tabular-nums">
                                        {hitungPorsiPersen(lainnyaKg)}
                                    </td>
                                </tr>
                            )}
                        </>
                    )}
                </tbody>
                {adaData && (
                    <tfoot className="border-t-2 border-border/80 bg-muted/30 font-semibold text-foreground">
                        <tr data-testid="baris-jenis-total">
                            <td
                                colSpan={2}
                                className="px-3 py-3 font-bold text-foreground"
                            >
                                Total
                            </td>
                            <td className="px-3 py-3 text-right font-bold text-foreground tabular-nums">
                                {formatBerat(totalKg)}
                            </td>
                            <td className="px-3 py-3 text-right font-bold text-foreground tabular-nums">
                                100%
                            </td>
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
}
