import { ChevronDown, Check, X } from 'lucide-react';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface SearchableOption {
    value: string;
    label: string;
    sublabel?: string;
}

interface SearchableSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SearchableOption[];
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    className?: string;
    triggerClassName?: string;
    size?: 'sm' | 'default';
    clearable?: boolean;
    id?: string;
    name?: string;
}

export function SearchableSelect({
    value,
    onChange,
    options,
    placeholder = 'Pilih opsi...',
    disabled = false,
    className = '',
    triggerClassName = '',
    size = 'default',
    clearable = true,
    id,
    name,
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Dapatkan label dari opsi yang sedang terpilih
    const selectedOption = useMemo(() => {
        return options.find((opt) => opt.value === value);
    }, [options, value]);

    // Filter daftar opsi berdasarkan input ketikan
    const filteredOptions = useMemo(() => {
        if (!query.trim()) {
            return options;
        }

        const q = query.toLowerCase().trim();

        return options.filter(
            (opt) =>
                opt.label.toLowerCase().includes(q) ||
                (opt.sublabel && opt.sublabel.toLowerCase().includes(q)),
        );
    }, [options, query]);

    // Handle click outside & auto-close saat blur / klik di luar
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleClickOutside = (e: MouseEvent | TouchEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setQuery('');
                setIsOpen(false);
                inputRef.current?.blur();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isOpen]);

    const handleSelectOption = (opt: SearchableOption) => {
        onChange(opt.value);
        setQuery('');
        setIsOpen(false);
        inputRef.current?.blur();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;

        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'Enter') {
                e.preventDefault();
                setIsOpen(true);
                setQuery('');
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev < filteredOptions.length - 1 ? prev + 1 : 0,
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev > 0 ? prev - 1 : filteredOptions.length - 1,
            );
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredOptions[highlightedIndex]) {
                handleSelectOption(filteredOptions[highlightedIndex]);
            } else if (filteredOptions[0]) {
                handleSelectOption(filteredOptions[0]);
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            setQuery('');
            setIsOpen(false);
            inputRef.current?.blur();
        }
    };

    return (
        <div
            ref={containerRef}
            className={cn('relative w-full select-none text-xs', className)}
        >
            {name && <input type="hidden" name={name} value={value} />}

            {/* Input / Trigger Box */}
            <div
                onClick={() => {
                    if (!disabled) {
                        setIsOpen(true);
                        inputRef.current?.focus();
                    }
                }}
                className={cn(
                    'flex w-full items-center justify-between rounded-lg border border-border/80 bg-card px-2.5 text-xs transition-colors duration-150',
                    size === 'sm' ? 'h-8.5' : 'h-9',
                    isOpen
                        ? 'border-primary ring-1 ring-primary/30'
                        : 'hover:border-primary/30',
                    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-text',
                    triggerClassName,
                )}
            >
                <input
                    ref={inputRef}
                    id={id}
                    type="text"
                    disabled={disabled}
                    value={isOpen ? query : selectedOption?.label || ''}
                    placeholder={
                        isOpen
                            ? selectedOption?.label || placeholder
                            : placeholder
                    }
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setHighlightedIndex(0);
                        if (!isOpen) setIsOpen(true);
                    }}
                    onFocus={() => {
                        setIsOpen(true);
                        setQuery('');
                    }}
                    onKeyDown={handleKeyDown}
                    className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden"
                />

                <div className="flex shrink-0 items-center gap-1 pl-1 text-muted-foreground">
                    {clearable && value && !isOpen && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onChange('');
                                setQuery('');
                            }}
                            className="rounded p-0.5 hover:text-foreground"
                            title="Hapus pilihan"
                        >
                            <X className="size-3" />
                        </button>
                    )}
                    <ChevronDown
                        className={cn(
                            'size-3.5 transition-transform duration-150',
                            isOpen && 'rotate-180 text-primary',
                        )}
                    />
                </div>
            </div>

            {/* Dropdown Options List */}
            {isOpen && (
                <div
                    ref={listRef}
                    className="absolute top-full left-0 z-50 mt-1 max-h-56 min-w-full w-max max-w-xs sm:max-w-sm animate-in overflow-y-auto rounded-xl border border-border/80 bg-card p-1 shadow-botanical-md duration-150 zoom-in-95 fade-in"
                >
                    {filteredOptions.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                            Tidak ada pilihan yang cocok.
                        </div>
                    ) : (
                        filteredOptions.map((opt, idx) => {
                            const isSelected = opt.value === value;
                            const isHighlighted = idx === highlightedIndex;

                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleSelectOption(opt)}
                                    onMouseEnter={() =>
                                        setHighlightedIndex(idx)
                                    }
                                    className={cn(
                                        'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors duration-100',
                                        isSelected
                                            ? 'bg-primary/10 font-bold text-primary'
                                            : isHighlighted
                                              ? 'bg-muted text-foreground'
                                              : 'text-foreground hover:bg-muted',
                                    )}
                                >
                                    <div className="min-w-0">
                                        <p className="truncate">{opt.label}</p>
                                        {opt.sublabel && (
                                            <p className="truncate text-[10px] text-muted-foreground">
                                                {opt.sublabel}
                                            </p>
                                        )}
                                    </div>

                                    {isSelected && (
                                        <Check className="size-3.5 shrink-0 text-primary" />
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchableSelect;
