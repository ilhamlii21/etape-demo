import { AlertCircle, Trash2, Upload, X } from 'lucide-react';
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface ImageUploadProps {
    currentUrl?: string | null; // URL foto saat ini (preview awal)
    onChange: (file: File | null) => void;
    label?: string; // default "Foto"
    aspectHint?: string; // misal "1:1" atau "16:9"
    maxSizeKb?: number; // default 2048
    disabled?: boolean;
    onDeleteCurrentUrl?: () => void;
    error?: string;
    className?: string;
    id?: string;
}

function getAspectRatioClass(aspectHint?: string): string {
    switch (aspectHint) {
        case '1:1': {
            return 'aspect-square';
        }

        case '16:9': {
            return 'aspect-video';
        }

        case '4:3': {
            return 'aspect-[4/3]';
        }

        case '3:2': {
            return 'aspect-[3/2]';
        }

        default: {
            return 'aspect-square';
        }
    }
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} KB`;
    }

    return `${(bytes / (1024 * 1024)).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
}

export function ImageUpload({
    currentUrl,
    onChange,
    label = 'Foto',
    aspectHint,
    maxSizeKb = 2048,
    disabled = false,
    onDeleteCurrentUrl,
    error,
    className,
    id,
}: ImageUploadProps) {
    const generatedId = useId();
    const inputId = id || `image-upload-${generatedId}`;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isCurrentUrlDeleted, setIsCurrentUrlDeleted] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    useEffect(() => {
        setIsCurrentUrlDeleted(false);
    }, [currentUrl]);

    const maxSizeMb = (maxSizeKb / 1024).toLocaleString('id-ID', {
        maximumFractionDigits: 1,
    });

    const handleFileSelection = (file: File) => {
        setValidationError(null);

        // Selaras dengan aturan server `mimes:jpg,jpeg,png,webp`.
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
            setValidationError(
                'Format berkas tidak valid. Harap pilih berkas gambar.'
            );

            return;
        }

        const maxSizeBytes = maxSizeKb * 1024;

        if (file.size > maxSizeBytes) {
            setValidationError(
                `Ukuran foto melebihi batas maksimal ${maxSizeMb} MB.`
            );

            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        const objectUrl = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(objectUrl);
        onChange(file);
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (file) {
            handleFileSelection(file);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (disabled) {
            return;
        }

        setIsDragging(true);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (disabled) {
            return;
        }

        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.currentTarget.contains(e.relatedTarget as Node)) {
            return;
        }

        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (disabled) {
            return;
        }

        const file = e.dataTransfer.files?.[0];

        if (file) {
            handleFileSelection(file);
        }
    };

    const handleDeleteCurrentUrl = () => {
        setIsCurrentUrlDeleted(true);
        setValidationError(null);
        onChange(null);

        if (onDeleteCurrentUrl) {
            onDeleteCurrentUrl();
        }
    };

    const handleRemoveUploadedFile = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(null);
        setPreviewUrl(null);
        setValidationError(null);
        onChange(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDropzoneKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) {
            return;
        }

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
        }
    };

    const hasActiveCurrentUrl = Boolean(currentUrl && !isCurrentUrlDeleted);
    const hasPreview = Boolean(previewUrl || hasActiveCurrentUrl);
    const activeErrorMessage = validationError || error;

    return (
        <div className={cn('space-y-2.5', className)}>
            <div className="flex items-center justify-between gap-2">
                <Label
                    htmlFor={inputId}
                    className="text-xs font-semibold text-foreground"
                >
                    {label}
                    {aspectHint && (
                        <span className="font-normal text-muted-foreground">
                            {' '}
                            (Rasio {aspectHint})
                        </span>
                    )}
                </Label>
            </div>

            <input
                ref={fileInputRef}
                id={inputId}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={disabled}
                onChange={handleInputChange}
            />

            <div
                className={cn(
                    'flex flex-col gap-3',
                    hasPreview && 'sm:flex-row sm:items-stretch'
                )}
            >
                {/* Pratinjau Foto */}
                {hasPreview && (
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs sm:w-44 shrink-0">
                        <div
                            className={cn(
                                'relative w-full max-w-35 overflow-hidden rounded-lg border border-border/60 bg-muted/30 shadow-2xs',
                                getAspectRatioClass(aspectHint)
                            )}
                        >
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Pratinjau foto yang diunggah"
                                    className="size-full object-cover"
                                />
                            ) : (
                                currentUrl && (
                                    <img
                                        src={currentUrl}
                                        alt={`Pratinjau ${label}`}
                                        className="size-full object-cover"
                                    />
                                )
                            )}
                        </div>

                        <div className="flex w-full flex-col items-center gap-1 text-center">
                            <span
                                className={cn(
                                    'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                                    previewUrl
                                        ? 'border-primary/25 bg-primary/10 text-primary'
                                        : 'border-border/80 bg-muted/60 text-muted-foreground'
                                )}
                            >
                                {previewUrl ? 'Foto Baru' : 'Foto Saat Ini'}
                            </span>

                            {previewUrl && selectedFile && (
                                <div className="w-full">
                                    <p
                                        className="truncate text-xs font-medium text-foreground"
                                        title={selectedFile.name}
                                    >
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-[11px] tabular-nums text-muted-foreground">
                                        {formatFileSize(selectedFile.size)}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Tombol Hapus */}
                        {previewUrl ? (
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={disabled}
                                onClick={handleRemoveUploadedFile}
                                className="w-full gap-1.5 text-xs"
                            >
                                <X className="size-3.5" />
                                <span>Batal</span>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={disabled}
                                onClick={handleDeleteCurrentUrl}
                                className="w-full gap-1.5 text-xs"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Hapus Foto</span>
                            </Button>
                        )}
                    </div>
                )}

                {/* Area Drag & Drop File Picker */}
                <div
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    onClick={() => {
                        if (!disabled) {
                            fileInputRef.current?.click();
                        }
                    }}
                    onKeyDown={handleDropzoneKeyDown}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                        'flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors duration-150 outline-none',
                        isDragging
                            ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                            : 'border-border/80 bg-card hover:border-primary/50 hover:bg-muted/30 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/40',
                        hasPreview ? 'min-h-40' : 'min-h-35',
                        disabled
                            ? 'cursor-not-allowed opacity-50'
                            : 'cursor-pointer'
                    )}
                >
                    <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Upload className="size-4" />
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={disabled}
                        onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                        }}
                        className="mb-1.5 pointer-events-auto"
                    >
                        Pilih Foto
                    </Button>

                    <p className="text-xs text-muted-foreground">
                        atau seret dan lepas foto ke sini
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground/80">
                        PNG, JPG, JPEG, WEBP hingga {maxSizeMb} MB
                    </p>
                </div>
            </div>

            {/* Pesan Kesalahan Validasi */}
            {activeErrorMessage && (
                <div className="flex items-center gap-1.5 text-xs text-status-danger">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{activeErrorMessage}</span>
                </div>
            )}
        </div>
    );
}

export default ImageUpload;