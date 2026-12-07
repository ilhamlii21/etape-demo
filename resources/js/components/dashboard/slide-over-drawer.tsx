import { X, ArrowLeft } from 'lucide-react';
import React, { useEffect } from 'react';

interface SlideOverDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onBack?: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    width?: string;
    showBackButton?: boolean;
}

export function SlideOverDrawer({
    isOpen,
    onClose,
    onBack,
    title,
    subtitle,
    children,
    footer,
    width = 'w-full md:w-[448px]',
    showBackButton = false,
}: SlideOverDrawerProps) {
    const hasBack = Boolean(showBackButton || onBack);

    // Handle penutupan drawer saat tombol Escape ditekan
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        if (isOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 isolate z-50 overflow-hidden">
            {/* Backdrop Overlay */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-150 ease-out"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Desktop Slide-Over + Mobile Bottom-Sheet Wrapper */}
            <div className="fixed inset-x-0 bottom-0 flex max-w-full justify-end md:inset-y-0 md:right-0 md:left-auto">
                <div
                    className={`bg-card ${width} flex max-h-[88vh] w-full transform flex-col justify-between rounded-t-2xl border-t border-border/80 shadow-botanical-md transition-transform duration-200 ease-out will-change-transform md:max-h-full md:rounded-none md:border-t-0 md:border-l`}
                >
                    {/* Mobile Bottom-Sheet Pull Handle Indicator */}
                    <div className="flex w-full justify-center pt-2 md:hidden">
                        <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
                    </div>

                    {/* Compact Sticky Header */}
                    <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/80 px-4 sm:px-5">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {hasBack ? (
                                <button
                                    type="button"
                                    onClick={onBack || onClose}
                                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    aria-label="Kembali"
                                >
                                    <ArrowLeft className="size-4" />
                                </button>
                            ) : null}
                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-bold text-foreground">
                                    {title}
                                </h2>
                                {subtitle && (
                                    <p className="truncate text-[11px] text-muted-foreground">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="flex size-7.5 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label="Tutup panel"
                        >
                            <X className="size-4" />
                        </button>
                    </div>

                    {/* Scrollable Body Content */}
                    <div className="flex-1 overflow-y-auto bg-background/50 p-4 sm:p-5">
                        {children}
                    </div>

                    {/* Sticky Footer */}
                    {footer && (
                        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border/80 bg-card p-3 px-4 sm:px-5">
                            {footer}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SlideOverDrawer;
