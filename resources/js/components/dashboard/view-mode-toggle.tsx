import { LayoutGrid, Table as TableIcon } from 'lucide-react';
import React from 'react';

interface ViewModeToggleProps {
    viewMode: 'table' | 'grid';
    onChange: (mode: 'table' | 'grid') => void;
    className?: string;
}

export function ViewModeToggle({
    viewMode,
    onChange,
    className = '',
}: ViewModeToggleProps) {
    return (
        <div
            className={`flex h-8.5 items-center rounded-lg border border-border/80 bg-muted/40 p-0.5 ${className}`}
        >
            <button
                type="button"
                onClick={() => onChange('grid')}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'grid'
                        ? 'bg-card text-primary shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Tampilan Grid Visual"
                aria-label="Tampilan Grid Visual"
            >
                <LayoutGrid className="size-3.5" />
            </button>
            <button
                type="button"
                onClick={() => onChange('table')}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'table'
                        ? 'bg-card text-primary shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Tampilan Tabel Data"
                aria-label="Tampilan Tabel Data"
            >
                <TableIcon className="size-3.5" />
            </button>
        </div>
    );
}

export default ViewModeToggle;
