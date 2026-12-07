import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import React from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    unit?: string;
    icon?: LucideIcon;
    href?: string;
    onClick?: () => void;
    className?: string;
}

/**
 * StatCard - Kartu Metrik Utilitarian Densitas Tinggi (Bab 7 & 8 DESIGN.md).
 * Tampilan bersih, tipografi tegas, bebas data semu, dan mendukung interaksi klik deep-link.
 */
export function StatCard({
    title,
    value,
    unit,
    icon: Icon,
    href,
    onClick,
    className = '',
}: StatCardProps) {
    const isClickable = Boolean(href || onClick);

    const cardClasses = `flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-all duration-150 sm:p-4 ${
        isClickable
            ? 'group cursor-pointer hover:border-primary/40 hover:bg-muted/30 active:scale-[0.99]'
            : ''
    } ${className}`;

    const content = (
        <>
            {/* 1. Header: Judul & Ikon Berkontras Jelas */}
            <div className="flex w-full items-start justify-between gap-2">
                <span
                    className={`line-clamp-1 text-xs font-semibold tracking-normal text-muted-foreground ${
                        isClickable
                            ? 'transition-colors group-hover:text-foreground'
                            : ''
                    }`}
                >
                    {title}
                </span>
                {Icon && (
                    <div
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground ${
                            isClickable
                                ? 'transition-colors group-hover:border-primary/20 group-hover:bg-primary/10 group-hover:text-primary'
                                : ''
                        }`}
                    >
                        <Icon className="size-4" />
                    </div>
                )}
            </div>

            {/* 2. Nilai Utama */}
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {value}
                </span>
                {unit && (
                    <span className="text-xs font-medium text-muted-foreground">
                        {unit}
                    </span>
                )}
            </div>
        </>
    );

    if (href) {
        return (
            <Link href={href} className={cardClasses}>
                {content}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`${cardClasses} w-full text-left`}
            >
                {content}
            </button>
        );
    }

    return <div className={cardClasses}>{content}</div>;
}

export default StatCard;
