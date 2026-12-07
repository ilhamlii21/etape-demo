import React from 'react';
import { formatBerat } from '@/lib/format-berat';
import { hitungIrisan } from '@/lib/pie-chart';
import type { ItemPieInput } from '@/lib/pie-chart';

interface PieChartProps {
    items: ItemPieInput[];
    lainnyaNilai?: number;
    sorotId?: string | null;
    onSorot?: (id: string | null) => void;
    className?: string;
}

/**
 * Komponen diagram lingkaran (Pie Chart) murni SVG inline.
 * Mematuhi docs/DESIGN.md Bab 11 (Zero Heavy Visualization Dependencies & Motion Preference).
 */
export function PieChart({
    items,
    lainnyaNilai = 0,
    sorotId,
    onSorot,
    className = '',
}: PieChartProps) {
    const irisanList = hitungIrisan(items, lainnyaNilai, {
        cx: 120,
        cy: 120,
        radius: 100,
    });

    if (irisanList.length === 0) {
        return (
            <div
                data-testid="pie-chart-kosong"
                className={`flex flex-col items-center justify-center p-6 text-muted-foreground ${className}`}
            >
                <svg
                    viewBox="0 0 240 240"
                    role="img"
                    aria-label="Diagram lingkaran kosong (belum ada data)"
                    className="size-52 sm:size-60"
                >
                    <circle
                        cx="120"
                        cy="120"
                        r="100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray="6 6"
                        className="text-border/60"
                    />
                </svg>
            </div>
        );
    }

    const irisanTeratas = irisanList[0];
    const descRingkas = `Jenis produk teratas adalah ${irisanTeratas.label} dengan porsi ${irisanTeratas.persen.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%.`;

    return (
        <div
            data-testid="pie-chart-container"
            className={`flex flex-col items-center justify-center p-2 ${className}`}
        >
            <svg
                viewBox="0 0 240 240"
                role="img"
                aria-labelledby="pie-title pie-desc"
                className="size-56 shrink-0 drop-shadow-sm transition-all sm:size-64 lg:size-72"
            >
                <title id="pie-title">
                    Diagram Lingkaran 10 Jenis Produk Teratas
                </title>
                <desc id="pie-desc">{descRingkas}</desc>

                <g className="transition-transform duration-300 motion-reduce:transition-none">
                    {irisanList.map((irisan) => {
                        const isSorot = sorotId === irisan.id;
                        const isDim =
                            sorotId !== null &&
                            sorotId !== undefined &&
                            !isSorot;
                        const opacity = isDim ? 0.35 : 1;
                        const labelA11y = `${irisan.label}: ${formatBerat(irisan.nilai)} (${irisan.persen.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%)`;

                        if (irisan.isLingkaranPenuh) {
                            return (
                                <circle
                                    key={irisan.id}
                                    data-testid={`pie-slice-${irisan.id}`}
                                    cx="120"
                                    cy="120"
                                    r="100"
                                    fill={irisan.warna}
                                    opacity={opacity}
                                    tabIndex={0}
                                    role="graphics-symbol"
                                    aria-label={labelA11y}
                                    onMouseEnter={() => onSorot?.(irisan.id)}
                                    onMouseLeave={() => onSorot?.(null)}
                                    onFocus={() => onSorot?.(irisan.id)}
                                    onBlur={() => onSorot?.(null)}
                                    className="cursor-pointer transition-opacity duration-150 outline-none focus-visible:stroke-foreground focus-visible:stroke-2"
                                />
                            );
                        }

                        return (
                            <path
                                key={irisan.id}
                                data-testid={`pie-slice-${irisan.id}`}
                                d={irisan.path}
                                fill={irisan.warna}
                                stroke="var(--card, #ffffff)"
                                strokeWidth="1.5"
                                opacity={opacity}
                                tabIndex={0}
                                role="graphics-symbol"
                                aria-label={labelA11y}
                                onMouseEnter={() => onSorot?.(irisan.id)}
                                onMouseLeave={() => onSorot?.(null)}
                                onFocus={() => onSorot?.(irisan.id)}
                                onBlur={() => onSorot?.(null)}
                                className="cursor-pointer transition-opacity duration-150 outline-none focus-visible:stroke-foreground focus-visible:stroke-2"
                            />
                        );
                    })}
                </g>
            </svg>
        </div>
    );
}
