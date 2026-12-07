import { Loader2, Trash2, X, ShieldAlert } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { vibrate } from '@/lib/pwa';

interface DeleteConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
    title?: string;
    description?: string;
    itemName?: string;
    itemType?: string;
    /** Jumlah entitas terdampak. Wajib diisi untuk operasi massal (bab 4A). */
    itemCount?: number;
    confirmText?: string;
    isDeleting?: boolean;
}

function DeleteConfirmationModalContent({
    onClose,
    onConfirm,
    title = 'Hapus Data',
    description,
    itemName,
    itemType = 'data',
    itemCount,
    confirmText = 'Hapus',
    isDeleting = false,
}: Omit<DeleteConfirmationModalProps, 'isOpen'>) {
    const [submitting, setSubmitting] = useState(false);
    const [countdown, setCountdown] = useState(3);

    // Hitung mundur 3 detik saat modal terbuka agar pengguna membaca peringatan
    useEffect(() => {
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);

                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const handleConfirm = async () => {
        if (countdown > 0) {
            return;
        }

        setSubmitting(true);

        try {
            await onConfirm();
            vibrate(30);
        } finally {
            setSubmitting(false);
        }
    };

    const isLoading = isDeleting || submitting;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            {/* Backdrop Overlay */}
            <div
                className="fixed inset-0 animate-in bg-black/50 backdrop-blur-xs transition-opacity duration-150 fade-in"
                onClick={isLoading ? undefined : onClose}
                aria-hidden="true"
            />

            {/* Modal Box */}
            <div className="relative z-10 w-full max-w-sm animate-in overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-md duration-150 zoom-in-95 fade-in">
                <div className="flex flex-col gap-3 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-status-danger-border bg-status-danger text-status-danger-foreground">
                                <Trash2 className="size-4" />
                            </div>
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <h3 className="truncate text-sm font-bold text-foreground">
                                    {title}
                                </h3>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    {description || (
                                        <>
                                            Data{' '}
                                            {itemName ? (
                                                <strong className="font-semibold text-foreground">
                                                    {itemName}
                                                </strong>
                                            ) : itemCount && itemCount > 1 ? (
                                                <strong className="font-semibold text-foreground tabular-nums">
                                                    {itemCount} {itemType}
                                                </strong>
                                            ) : (
                                                itemType
                                            )}{' '}
                                            akan dihapus dari sistem.
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                            aria-label="Tutup"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>

                    {/* Action Buttons Footer */}
                    <div className="mt-2 flex items-center justify-end gap-2 border-t border-border/60 pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            disabled={isLoading}
                            className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                        >
                            <X className="size-3.5" />
                            <span>Batal</span>
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={handleConfirm}
                            disabled={isLoading || countdown > 0}
                            className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                        >
                            {isLoading ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : countdown > 0 ? (
                                <ShieldAlert className="size-3.5" />
                            ) : (
                                <Trash2 className="size-3.5" />
                            )}
                            <span>
                                {countdown > 0
                                    ? `Tunggu (${countdown}s)`
                                    : confirmText}
                            </span>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function DeleteConfirmationModal(props: DeleteConfirmationModalProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <DeleteConfirmationModalContent
            key={props.itemName || 'delete-modal'}
            {...props}
        />
    );
}

export default DeleteConfirmationModal;
