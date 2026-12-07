import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    FileText,
    Clock,
    ExternalLink,
    Eye,
    User,
    MapPin,
    Sprout,
    TreeDeciduous,
    Calendar,
} from 'lucide-react';
import React from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { TIPE_PENGAJUAN, USER_ROLES } from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatKecamatan } from '@/lib/utils';
import type { NotificationItem, User as Pengguna } from '@/types/dashboard';
import { SlideOverDrawer } from './slide-over-drawer';

interface NotificationDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    notifications: NotificationItem[];
}

/** Ikon per tipe pengajuan agar tiap notifikasi langsung terbaca sekilas. */
function getNotificationIcon(type?: string) {
    switch (type) {
        case TIPE_PENGAJUAN.LAPORAN_BIBIT:
            return TreeDeciduous;
        case TIPE_PENGAJUAN.LAPORAN_PANEN:
        case TIPE_PENGAJUAN.LAPORAN_TANAM:
            return Sprout;
        default:
            return FileText;
    }
}

export function NotificationDrawer({
    isOpen,
    onClose,
    notifications,
}: NotificationDrawerProps) {
    const page = usePage();
    const role = (page.props.auth?.user as Pengguna | undefined)?.role;

    /**
     * Pintasan "Buka Pusat Pelaporan Lengkap" adalah navigasi halaman, bukan
     * tautan entitas, jadi penjaganya di sini langsung: Pusat Pelaporan dijaga
     * `role:super_admin,admin_pusat,admin_chapter`. Untuk per-entitas, tautan
     * diserahkan ke `EntityLink` agar peran dan tujuan alternatifnya mengikuti
     * registri (kamus bab 16).
     */
    const bolehBukaPelaporan = role !== USER_ROLES.PETANI;

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title="Notifikasi Pengajuan"
        >
            <div className="flex flex-col gap-3">
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                        <div className="mb-3 rounded-full bg-muted p-3 text-muted-foreground">
                            <Bell className="size-6" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                            Tidak ada notifikasi baru
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Semua laporan dan pengajuan sudah diverifikasi.
                        </p>
                    </div>
                ) : (
                    notifications.map((item) => {
                        const TipeIcon = getNotificationIcon(item.type);

                        return (
                            <div
                                key={item.id}
                                className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-3.5"
                            >
                                {/* Header: Title & Timestamp */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                            <TipeIcon className="size-3.5" />
                                        </div>
                                        <h4 className="truncate text-xs font-bold text-foreground">
                                            {item.title}
                                        </h4>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1 text-right text-[11px] text-muted-foreground tabular-nums">
                                        <Clock className="size-3 shrink-0" />
                                        <span>
                                            {item.created_at_formatted ||
                                                item.time_ago}
                                        </span>
                                    </div>
                                </div>

                                {/* Deskripsi Laporan */}
                                <p className="text-xs leading-relaxed text-foreground">
                                    {item.description}
                                </p>

                                {/* Detail Metadata (Petani, Lokasi, Jenis Produk) */}
                                <div className="flex flex-col gap-2 rounded-lg border border-border/60 bg-muted/40 p-2.5">
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="flex min-w-0 items-center gap-1.5">
                                            <User className="size-3.5 shrink-0 text-muted-foreground" />
                                            <span className="truncate font-semibold text-foreground">
                                                <EntityLink
                                                    kind={ENTITY_KIND.PETANI}
                                                    id={item.petani_id}
                                                    nama={item.petani_nama}
                                                >
                                                    {item.petani_nama ||
                                                        'Petani Mitra'}
                                                </EntityLink>
                                            </span>
                                        </div>

                                        <div className="flex min-w-0 items-center justify-end gap-1.5 text-right">
                                            <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                                            {/* `lokasi` sudah berupa teks siap tampil
                                                ("Kec. X" / "Chapter Y"); id kecamatan
                                                tidak ikut di payload notifikasi, jadi
                                                hanya chapter yang punya tautan sah. */}
                                            <span className="truncate text-muted-foreground">
                                                {formatKecamatan(
                                                    item.lokasi ||
                                                        item.chapter_nama ||
                                                        'Banyumas',
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {(item.jenis_nama || item.detail_info) && (
                                        <div className="grid grid-cols-2 gap-2 border-t border-border/40 pt-2 text-[10px]">
                                            <div className="flex min-w-0 items-center">
                                                {item.jenis_nama ? (
                                                    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                                                        <Sprout className="size-3 shrink-0 text-primary" />
                                                        <span className="truncate">
                                                            <EntityLink
                                                                kind={
                                                                    ENTITY_KIND.JENIS_PRODUK
                                                                }
                                                                id={
                                                                    item.jenis_id
                                                                }
                                                                nama={
                                                                    item.jenis_nama
                                                                }
                                                            >
                                                                {
                                                                    item.jenis_nama
                                                                }
                                                            </EntityLink>
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        -
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex min-w-0 items-center justify-end">
                                                {item.detail_info ? (
                                                    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-md border border-border/80 bg-card px-2 py-0.5 font-medium text-foreground tabular-nums">
                                                        <Calendar className="size-3 shrink-0 text-muted-foreground" />
                                                        <span className="truncate">
                                                            {item.detail_info}
                                                        </span>
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Tombol Tinjau: tujuan mengikuti registri, jadi
                                    AdminChapter ke Pusat Pelaporan dan Petani ke
                                    seksi Ringkasan miliknya. */}
                                {item.pengajuan_id && (
                                    <div className="pt-0.5">
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-full gap-1.5 text-xs font-semibold"
                                        >
                                            <EntityLink
                                                kind={ENTITY_KIND.PENGAJUAN}
                                                id={item.pengajuan_id}
                                                onClick={onClose}
                                            >
                                                <Eye className="size-3.5 shrink-0 text-muted-foreground" />
                                                <span>Tinjau Laporan</span>
                                            </EntityLink>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}

                {bolehBukaPelaporan && (
                    <div className="mt-2 text-center">
                        <Link
                            href="/dashboard/pelaporan"
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:underline"
                        >
                            <span>Buka Pusat Pelaporan Lengkap</span>
                            <ExternalLink className="size-3.5" />
                        </Link>
                    </div>
                )}
            </div>
        </SlideOverDrawer>
    );
}

export default NotificationDrawer;
