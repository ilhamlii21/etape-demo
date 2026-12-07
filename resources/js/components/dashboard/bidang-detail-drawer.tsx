import { Link } from '@inertiajs/react';
import { Edit2, FolderTree, Library, Trash2 } from 'lucide-react';
import React from 'react';
import { SlideOverDrawer } from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import type { Bidang } from '@/types/dashboard';

interface BidangDetailDrawerProps {
    detail: Bidang | null;
    onClose: () => void;
    onEdit: (item: Bidang) => void;
    onDelete: (item: Bidang) => void;
}

/**
 * BidangDetailDrawer - Laci rincian komprehensif untuk satu entitas Bidang pertanian (Level 1).
 * Menyajikan 4 bento mini metrik, daftar sub-bidang terhubung dengan EntityLink, dan aksi cepat.
 */
export function BidangDetailDrawer({
    detail,
    onClose,
    onEdit,
    onDelete,
}: BidangDetailDrawerProps) {
    if (!detail) {
        return null;
    }

    const totalSub = detail.total_sub_bidang ?? detail.sub_bidang?.length ?? 0;
    const totalKat = detail.total_kategori ?? 0;
    const totalJenis = detail.total_jenis ?? 0;

    return (
        <SlideOverDrawer
            isOpen={Boolean(detail)}
            onClose={onClose}
            title={detail.nama_bidang}
            subtitle="Tingkat 1 klasifikasi produk"
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(detail)}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        <Trash2 className="size-3.5" />
                        <span>Hapus</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(detail)}
                        className="h-8.5 gap-1.5 text-xs font-semibold"
                    >
                        <Edit2 className="size-3.5" />
                        <span>Ubah</span>
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-4 text-xs">
                {/* 1. Meta Bar */}
                <div className="flex items-center justify-end border-b border-border/60 pb-2 text-[11px] tabular-nums">
                    <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-foreground">
                        <Library className="size-3 text-muted-foreground" />
                        <span>Tingkat 1 dari 4</span>
                    </span>
                </div>

                {/* 2. Bento Grid 4 Mini Metrik */}
                <div className="grid grid-cols-2 gap-2">
                    {/* Metrik 1: Total Sub Bidang */}
                    <Link
                        href={`/dashboard/sub-bidang?search=${encodeURIComponent(detail.nama_bidang)}`}
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Data Sub Bidang di bidang ini"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Sub Bidang
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalSub}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Sub Bidang &rarr;
                            </span>
                        </div>
                    </Link>

                    {/* Metrik 2: Total Kategori */}
                    <Link
                        href={`/dashboard/kategori-produk?bidang=${detail.id}`}
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Data Kategori Produk di bidang ini"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Kategori Produk
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalKat}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Kategori &rarr;
                            </span>
                        </div>
                    </Link>

                    {/* Metrik 3: Total Jenis Produk */}
                    <Link
                        href="/dashboard/jenis-produk"
                        className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
                        title="Buka Data Jenis Produk"
                    >
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Jenis Produk
                        </span>
                        <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-base font-bold text-foreground">
                                {totalJenis}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                Jenis Produk &rarr;
                            </span>
                        </div>
                    </Link>

                    {/* Metrik 4: Status Kelengkapan */}
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Kelengkapan
                        </span>
                        <div className="mt-1">
                            <span className="text-xs font-bold text-foreground">
                                {totalSub > 0 ? 'Terstruktur' : 'Belum Lengkap'}
                            </span>
                            <p className="text-[10px] text-muted-foreground">
                                {totalJenis > 0
                                    ? `${totalJenis} jenis produk`
                                    : 'Belum ada jenis produk'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 3. Sub Bidang Terhubung */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <FolderTree className="size-3.5 text-primary" />
                            <span className="text-[11px] font-bold text-muted-foreground">
                                Sub Bidang Terhubung
                            </span>
                        </div>
                        <span className="text-[11px] font-semibold text-foreground tabular-nums">
                            {detail.sub_bidang?.length ?? 0} Sub Bidang
                        </span>
                    </div>

                    {detail.sub_bidang && detail.sub_bidang.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {detail.sub_bidang.map((sb) => (
                                <span
                                    key={sb.id}
                                    className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/40 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/70"
                                >
                                    <EntityLink
                                        kind={ENTITY_KIND.SUB_BIDANG}
                                        id={sb.id}
                                        nama={sb.nama_sub_bidang}
                                    >
                                        {sb.nama_sub_bidang}
                                    </EntityLink>
                                    {sb.kategori_produk &&
                                        sb.kategori_produk.length > 0 && (
                                            <span className="rounded bg-muted px-1 text-[10px] text-muted-foreground tabular-nums">
                                                {sb.kategori_produk.length} kat
                                            </span>
                                        )}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground italic">
                            Belum ada sub bidang yang terhubung ke bidang ini.
                        </p>
                    )}
                </div>
            </div>
        </SlideOverDrawer>
    );
}

export default BidangDetailDrawer;
