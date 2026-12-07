import { Link } from '@inertiajs/react';
import { Edit2, ListTree, Trash2 } from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import type { EntityKind } from '@/constants/entity-links';

export interface BarisTaksonomi {
    label: string;
    nilai: React.ReactNode;
}

export interface TurunanTaksonomi {
    kind: EntityKind;
    id: string;
    nama: string;
    extra?: React.ReactNode;
}

export interface BentoMetrikTaksonomi {
    label: string;
    nilai: React.ReactNode;
    keterangan?: string;
    href?: string;
}

/**
 * Isi rincian satu entitas taksonomi.
 *
 * Registri `entity-links.ts` sudah memetakan tiap tingkat ke halamannya, jadi
 * drawer ini menerima data yang sudah jadi dan cukup menampilkannya — tanpa
 * tahu tingkat mana yang sedang dibuka.
 */
export interface TaksonomiDetail {
    nama: string;
    /** Label tingkat, contoh `Level 1 klasifikasi jenis produk`. */
    tingkat: string;
    baris: BarisTaksonomi[];
    bento?: BentoMetrikTaksonomi[];
    /**
     * Seksi turunan. Tingkat daun (Jenis Produk) tidak punya turunan di dalam
     * klasifikasi, jadi bagian ini boleh dikosongkan dan sektornya tidak
     * dirender sama sekali — lebih jujur daripada menampilkan keadaan kosong
     * yang menyiratkan ada data yang gagal dimuat.
     */
    turunan?: {
        label: string;
        item: TurunanTaksonomi[];
    };
}

interface TaksonomiDetailDrawerProps {
    detail: TaksonomiDetail | null;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

/** Satu baris definisi: label kiri, nilai kanan. */
function BarisInfo({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <span className="shrink-0 text-muted-foreground">{label}</span>
            <span className="min-w-0 truncate text-right font-medium text-foreground">
                {children}
            </span>
        </div>
    );
}

/**
 * TaksonomiDetailDrawer - Rincian satu entitas klasifikasi 4 tingkat
 * (Bidang -> Sub Bidang -> Kategori Produk -> Jenis Produk).
 */
export function TaksonomiDetailDrawer({
    detail,
    onClose,
    onEdit,
    onDelete,
}: TaksonomiDetailDrawerProps) {
    if (!detail) {
        return null;
    }

    return (
        <SlideOverDrawer
            isOpen={Boolean(detail)}
            onClose={onClose}
            title={detail.nama}
            subtitle={detail.tingkat}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={onDelete}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Trash2 className="size-3.5" />
                        <span>Hapus</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onEdit}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <Edit2 className="size-3.5" />
                        <span>Ubah</span>
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 text-xs">
                {/* 1. Bento Grid Metrik (bila tersedia) */}
                {detail.bento && detail.bento.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                        {detail.bento.map((item, idx) => {
                            const cardContent = (
                                <div className="flex h-full flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                                    <span className="text-[10px] font-semibold text-muted-foreground">
                                        {item.label}
                                    </span>
                                    <div className="mt-1 flex flex-col gap-0.5">
                                        <span className="text-base font-bold text-foreground">
                                            {item.nilai}
                                        </span>
                                        {item.keterangan ? (
                                            <span className="text-[10px] text-muted-foreground">
                                                {item.keterangan}
                                            </span>
                                        ) : null}
                                    </div>
                                </div>
                            );

                            return item.href ? (
                                <Link
                                    key={idx}
                                    href={item.href}
                                    className="group block transition-opacity hover:opacity-85"
                                >
                                    {cardContent}
                                </Link>
                            ) : (
                                <div key={idx}>{cardContent}</div>
                            );
                        })}
                    </div>
                ) : null}

                {/* 2. Identitas */}
                <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    {detail.baris.map((baris) => (
                        <BarisInfo key={baris.label} label={baris.label}>
                            {baris.nilai}
                        </BarisInfo>
                    ))}
                </div>

                {/* 3. Turunan langsung (tidak dirender pada tingkat daun) */}
                {detail.turunan ? (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ListTree className="size-3.5 shrink-0 text-muted-foreground" />
                                <span className="font-semibold text-foreground">
                                    {detail.turunan.label}
                                </span>
                            </div>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                                {detail.turunan.item.length}{' '}
                                {detail.turunan.label}
                            </span>
                        </div>

                        {detail.turunan.item.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {detail.turunan.item.map((item) => (
                                    <span
                                        key={item.id}
                                        className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                                    >
                                        <EntityLink
                                            kind={item.kind}
                                            id={item.id}
                                            nama={item.nama}
                                        >
                                            {item.nama}
                                        </EntityLink>
                                        {item.extra ? (
                                            <span className="rounded bg-muted px-1 text-[10px] text-muted-foreground tabular-nums">
                                                {item.extra}
                                            </span>
                                        ) : null}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <span className="text-[11px] text-muted-foreground italic">
                                Belum ada {detail.turunan.label.toLowerCase()}{' '}
                                terhubung.
                            </span>
                        )}
                    </div>
                ) : null}
            </div>
        </SlideOverDrawer>
    );
}

export default TaksonomiDetailDrawer;
