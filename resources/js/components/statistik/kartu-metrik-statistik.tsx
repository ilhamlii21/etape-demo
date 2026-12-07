import type { LucideIcon } from 'lucide-react';
import React from 'react';

interface KartuMetrikStatistikProps {
    judul: string;
    nilai: string | number;
    satuan?: string;
    keterangan?: string;
    ikon: LucideIcon;
    testId?: string;
    className?: string;
}

/**
 * KartuMetrikStatistik - Kartu metrik publik utilitarian bertema Botanical Editorial.
 * Menampilkan ringkasan metrik publik dengan angka tabular-nums tegas tanpa animasi berlebih.
 */
export function KartuMetrikStatistik({
    judul,
    nilai,
    satuan,
    keterangan,
    ikon: Icon,
    testId,
    className = '',
}: KartuMetrikStatistikProps) {
    return (
        <div
            data-testid={testId}
            className={`relative flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm ${className}`}
        >
            {/* Header: Judul & Ikon Chip */}
            <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                    {judul}
                </span>
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                </div>
            </div>

            {/* Nilai Utama */}
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                    {nilai}
                </span>
                {satuan && (
                    <span className="text-sm font-medium text-muted-foreground">
                        {satuan}
                    </span>
                )}
            </div>

            {/* Keterangan Kontekstual */}
            {keterangan && (
                <p className="mt-2 text-xs text-muted-foreground">
                    {keterangan}
                </p>
            )}
        </div>
    );
}

export default KartuMetrikStatistik;
