import { Link } from '@inertiajs/react';
import {
    Calendar,
    ArrowUpRight,
    Clock,
    ArrowRight,
    PackageCheck,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import EntityLink from '@/components/entity-link';
import { APP_ROUTES } from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { getHorizonColorTokens } from '@/lib/utils';
import type {
    UpcomingHarvest,
    SupplyComposition,
    ReadyStockItem,
} from '@/types/dashboard';

interface SupplyIntelligencePanelProps {
    readyStockItems?: ReadyStockItem[];
    supplyComposition?: SupplyComposition[];
    upcomingHarvests?: UpcomingHarvest[];
    pendingCount?: number;
}

export function SupplyIntelligencePanel({
    readyStockItems = [],
    supplyComposition = [],
    upcomingHarvests = [],
    pendingCount = 0,
}: SupplyIntelligencePanelProps) {
    const displayReady = readyStockItems.slice(0, 4);

    // Kunci urutan jadwal panen secara tegas berdasarkan sisa hari tersedikit (H+0 -> H+1 -> H+3 -> dst)
    const sortedUpcoming: UpcomingHarvest[] = useMemo(() => {
        return [...upcomingHarvests].sort(
            (a, b) => (a.hari_lagi ?? 0) - (b.hari_lagi ?? 0),
        );
    }, [upcomingHarvests]);

    const ITEMS_PER_PAGE = 4;
    const [upcomingPage, setUpcomingPage] = useState(1);
    const totalUpcoming = sortedUpcoming.length;
    const totalUpcomingPages = Math.max(
        1,
        Math.ceil(totalUpcoming / ITEMS_PER_PAGE),
    );
    const currentPage = Math.min(upcomingPage, totalUpcomingPages);
    const pageStartIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentUpcomingSlice = useMemo(() => {
        return sortedUpcoming.slice(
            pageStartIndex,
            pageStartIndex + ITEMS_PER_PAGE,
        );
    }, [sortedUpcoming, pageStartIndex]);

    interface DayCluster {
        key: string;
        hari_lagi: number;
        count: number;
        sampleNames: string[];
        totalVolume: string;
        firstIndex: number;
    }

    // Klaster jadwal berdasarkan hari pada horizon 14 hari agar timeline mencakup seluruh hari panen riil
    const dayClusters = useMemo<DayCluster[]>(() => {
        const map = new Map<number, UpcomingHarvest[]>();
        sortedUpcoming.forEach((item) => {
            const day = Math.max(0, Math.min(14, item.hari_lagi ?? 0));
            const list = map.get(day) ?? [];
            list.push(item);
            map.set(day, list);
        });

        const clusters: DayCluster[] = [];
        map.forEach((items, day) => {
            const firstIndex = sortedUpcoming.findIndex(
                (u) => (u.hari_lagi ?? 0) === day,
            );
            const uniqueNames = Array.from(new Set(items.map((i) => i.jenis)));
            clusters.push({
                key: `day-${day}`,
                hari_lagi: day,
                count: items.length,
                sampleNames: uniqueNames,
                totalVolume:
                    items.length === 1
                        ? items[0].estimasi_volume
                        : `${items.length} jenis`,
                firstIndex: Math.max(0, firstIndex),
            });
        });

        return clusters.sort((a, b) => a.hari_lagi - b.hari_lagi);
    }, [sortedUpcoming]);

    // Hitung posisi horizontal pin radar panen dengan proteksi tabrakan optik (anti-collision)
    const pinPositions = useMemo(() => {
        const positions: number[] = [];

        dayClusters.forEach((cluster: DayCluster, idx: number) => {
            let pct = Math.min(94, Math.max(6, (cluster.hari_lagi / 14) * 100));

            // Jika ada pin yang harinya sama atau sangat berdekatan, beri offset optik agar tidak tumpang tindih
            if (idx > 0 && pct <= positions[idx - 1] + 4) {
                pct = Math.min(96, positions[idx - 1] + 4);
            }

            positions.push(pct);
        });

        return positions;
    }, [dayClusters]);

    const [activeReadyIndex, setActiveReadyIndex] = useState<number | null>(
        null,
    );
    const [activeClusterKey, setActiveClusterKey] = useState<string | null>(
        null,
    );

    return (
        <div className="flex flex-col gap-4">
            {/* 1. Actionable Operational Alert Banner (Muncul bila ada pending review) */}
            {pendingCount > 0 && (
                <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-status-warning-border bg-status-warning p-3 text-xs sm:flex-row sm:items-center sm:px-4 sm:py-2.5">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-status-warning-foreground/10 text-status-warning-foreground">
                            <Clock className="size-3.5" />
                        </div>
                        <span className="font-medium text-status-warning-foreground">
                            Ada{' '}
                            <strong>{pendingCount} pengajuan laporan</strong>{' '}
                            petani yang memerlukan verifikasi Anda hari ini.
                        </span>
                    </div>
                    <Link
                        href={APP_ROUTES.DASHBOARD_PELAPORAN}
                        className="inline-flex shrink-0 items-center gap-1 font-bold text-status-warning-foreground transition-opacity hover:opacity-80"
                    >
                        <span>Tinjau & Verifikasi</span>
                        <ArrowRight className="size-3.5" />
                    </Link>
                </div>
            )}

            {/* 2. Dua Kolom Bento Simetris: Stok Siap Panen (Tersedia) vs Jadwal Panen Mendatang */}
            <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                {/* Panel Kiri: Stok Pangan Siap Panen (Tersedia Hari Ini) */}
                <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm sm:p-4">
                    <div className="flex flex-col">
                        {/* Header Panel Kiri */}
                        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                    <PackageCheck className="size-4" />
                                </div>
                                <h3 className="text-xs font-bold text-foreground sm:text-sm">
                                    Stok Pangan Siap Panen (Tersedia)
                                </h3>
                            </div>
                            <Link
                                href={
                                    APP_ROUTES.DASHBOARD_SIKLUS_TANAM_TERSEDIA
                                }
                                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary transition-colors hover:underline"
                            >
                                <span>Lihat Stok</span>
                                <ArrowUpRight className="size-3" />
                            </Link>
                        </div>

                        {/* Bar Proporsional Distribusi Stok */}
                        <div className="mt-2.5 flex flex-col gap-1">
                            <div className="relative flex h-5 w-full items-center">
                                <div className="relative flex h-2.5 w-full rounded-full bg-muted/80">
                                    {supplyComposition.map((item, idx) => {
                                        const isActive =
                                            activeReadyIndex === idx;

                                        return (
                                            <div
                                                key={idx}
                                                style={{
                                                    width: `${item.persentase}%`,
                                                    backgroundColor: item.color,
                                                }}
                                                onMouseEnter={() =>
                                                    setActiveReadyIndex(idx)
                                                }
                                                onMouseLeave={() =>
                                                    setActiveReadyIndex(null)
                                                }
                                                onFocus={() =>
                                                    setActiveReadyIndex(idx)
                                                }
                                                onBlur={() =>
                                                    setActiveReadyIndex(null)
                                                }
                                                tabIndex={0}
                                                className={`group/seg relative flex h-full cursor-pointer items-center border-r border-card/40 transition-opacity duration-150 last:border-r-0 ${
                                                    idx === 0
                                                        ? 'rounded-l-full'
                                                        : ''
                                                } ${
                                                    idx ===
                                                    supplyComposition.length - 1
                                                        ? 'rounded-r-full'
                                                        : ''
                                                } ${
                                                    isActive
                                                        ? 'z-20 brightness-125'
                                                        : activeReadyIndex !==
                                                            null
                                                          ? 'opacity-35'
                                                          : 'opacity-100'
                                                }`}
                                                aria-label={`${item.jenis}: ${item.volume} (${item.persentase}%)`}
                                            >
                                                {/* Hover & Focus Floating Tooltip (Crystal-clear, unskewed 1:1 scale) */}
                                                <div
                                                    className={`pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 flex-col items-center whitespace-nowrap transition-opacity duration-150 ${
                                                        isActive
                                                            ? 'flex opacity-100'
                                                            : 'hidden group-hover/seg:flex'
                                                    }`}
                                                >
                                                    <div className="rounded-md border border-border/80 bg-popover px-2.5 py-1 text-[11px] font-medium text-popover-foreground shadow-lg backdrop-blur-md">
                                                        <span className="font-bold text-foreground">
                                                            {item.jenis}
                                                        </span>
                                                        <span className="mx-1 text-muted-foreground">
                                                            •
                                                        </span>
                                                        <span className="font-bold text-primary tabular-nums">
                                                            {item.volume}
                                                        </span>
                                                        <span className="ml-1.5 text-[10px] text-muted-foreground tabular-nums">
                                                            ({item.persentase}%)
                                                        </span>
                                                    </div>
                                                    <div className="size-1.5 -translate-y-1/2 rotate-45 border-r border-b border-border/80 bg-popover" />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="flex items-center justify-between px-0.5 text-[10px] text-muted-foreground">
                                <span>Distribusi Jenis Produk Utama</span>
                                <span className="tabular-nums">Total 100%</span>
                            </div>
                        </div>

                        {/* List 4 Item Stok Siap Panen (Terkunci min-h agar tidak collapse) */}
                        <div className="mt-2 min-h-[164px] divide-y divide-border/60">
                            {displayReady.length === 0 ? (
                                <div className="flex h-[164px] items-center justify-center text-xs text-muted-foreground">
                                    Belum ada pasokan siap panen tercatat hari
                                    ini.
                                </div>
                            ) : (
                                displayReady.map((item, idx) => {
                                    const dotColor =
                                        supplyComposition[idx]?.color ||
                                        '#16a34a';
                                    const isActive = activeReadyIndex === idx;

                                    return (
                                        <div
                                            key={item.id || idx}
                                            onMouseEnter={() =>
                                                setActiveReadyIndex(idx)
                                            }
                                            onMouseLeave={() =>
                                                setActiveReadyIndex(null)
                                            }
                                            className={`flex items-center justify-between rounded-lg px-2 py-2 text-xs transition-colors ${
                                                isActive
                                                    ? 'bg-muted/60'
                                                    : 'hover:bg-muted/30'
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <span
                                                    className={`size-2 shrink-0 rounded-full transition-transform duration-150 ${
                                                        isActive
                                                            ? 'scale-150 ring-2 ring-card'
                                                            : ''
                                                    }`}
                                                    style={{
                                                        backgroundColor:
                                                            dotColor,
                                                    }}
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-foreground">
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.JENIS_PRODUK
                                                            }
                                                            id={item.jenis_id}
                                                            nama={item.jenis}
                                                        >
                                                            {item.jenis}
                                                        </EntityLink>
                                                    </p>
                                                    <p className="truncate text-[10px] text-muted-foreground">
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.CHAPTER
                                                            }
                                                            id={item.chapter_id}
                                                            nama={
                                                                item.chapter_nama
                                                            }
                                                        >
                                                            {item.chapter_nama}
                                                        </EntityLink>{' '}
                                                        •{' '}
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.KECAMATAN
                                                            }
                                                            id={
                                                                item.kecamatan_id
                                                            }
                                                            nama={
                                                                item.kecamatan_nama
                                                            }
                                                        >
                                                            {
                                                                item.kecamatan_nama
                                                            }
                                                        </EntityLink>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <span className="text-xs font-bold text-foreground tabular-nums">
                                                    {item.volume}
                                                </span>
                                                <span className="inline-flex items-center gap-0.5 rounded border border-status-success-border bg-status-success px-1.5 py-0.5 text-[10px] font-bold text-status-success-foreground">
                                                    <CheckCircle2 className="size-2.5" />
                                                    <span>Siap Panen</span>
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Panel Kanan: Jadwal Panen Mendatang (14 Hari ke Depan) */}
                <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm sm:p-4">
                    <div className="flex flex-col">
                        {/* Header Panel Kanan */}
                        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                                    <Calendar className="size-4" />
                                </div>
                                <h3 className="truncate text-xs font-bold text-foreground sm:text-sm">
                                    Jadwal Panen Mendatang (14 Hari ke Depan)
                                </h3>
                            </div>
                            <Link
                                href={APP_ROUTES.DASHBOARD_SIKLUS_TANAM}
                                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary transition-colors hover:underline"
                            >
                                <span>Siklus Tanam</span>
                                <ArrowUpRight className="size-3" />
                            </Link>
                        </div>

                        {/* Interactive Linear Event-Horizon Track (H+0 s.d. H+14) */}
                        <div className="mt-2.5 flex flex-col gap-1">
                            <div className="relative flex h-5 w-full items-center">
                                {/* Clean Neutral Track Rail with End Limits */}
                                <div className="h-2.5 w-full rounded-full border border-border/60 bg-muted/80" />

                                {/* Subtle Benchmark Points at 0%, 50%, 100% */}
                                <div className="pointer-events-none absolute left-0 size-2.5 -translate-x-1/2 rounded-full bg-border" />
                                <div className="pointer-events-none absolute left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-border" />
                                <div className="pointer-events-none absolute left-full size-2.5 -translate-x-1/2 rounded-full bg-border" />

                                {/* Distributed Commodity Day-Cluster Pins */}
                                {dayClusters.map((cluster, idx) => {
                                    const leftPct = pinPositions[idx] ?? 50;
                                    const tokens = getHorizonColorTokens(
                                        cluster.hari_lagi,
                                    );
                                    const isActive =
                                        activeClusterKey === cluster.key;

                                    return (
                                        <div
                                            key={cluster.key}
                                            style={{ left: `${leftPct}%` }}
                                            onMouseEnter={() =>
                                                setActiveClusterKey(cluster.key)
                                            }
                                            onMouseLeave={() =>
                                                setActiveClusterKey(null)
                                            }
                                            onFocus={() =>
                                                setActiveClusterKey(cluster.key)
                                            }
                                            onBlur={() =>
                                                setActiveClusterKey(null)
                                            }
                                            onClick={() => {
                                                const targetPage =
                                                    Math.floor(
                                                        cluster.firstIndex /
                                                            ITEMS_PER_PAGE,
                                                    ) + 1;
                                                setUpcomingPage(targetPage);
                                            }}
                                            className="group/pin absolute z-10 flex -translate-x-1/2 cursor-pointer items-center justify-center"
                                            tabIndex={0}
                                            role="button"
                                            aria-label={`H+${cluster.hari_lagi}: ${cluster.count} jadwal panen (${cluster.totalVolume})`}
                                        >
                                            {/* Pin Marker: Titik Tunggal vs Kapsul Angka Multi-Panen (Langsung Terbaca Tanpa Hover) */}
                                            {cluster.count === 1 ? (
                                                <div
                                                    style={{
                                                        backgroundColor:
                                                            tokens.color,
                                                    }}
                                                    className={`size-3 rounded-full shadow-xs ring-2 ring-card transition-transform duration-150 ${
                                                        isActive
                                                            ? 'scale-150 ring-3 ring-foreground/40'
                                                            : 'group-hover/pin:scale-130'
                                                    }`}
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        backgroundColor:
                                                            tokens.color,
                                                    }}
                                                    className={`flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 shadow-xs ring-2 ring-card transition-transform duration-150 ${
                                                        isActive
                                                            ? 'scale-125 ring-3 ring-foreground/40'
                                                            : 'group-hover/pin:scale-115'
                                                    }`}
                                                >
                                                    <span className="text-[9px] leading-none font-black text-white tabular-nums drop-shadow-xs">
                                                        {cluster.count}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Hover & Focus Floating Tooltip */}
                                            <div
                                                className={`pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 flex-col items-center whitespace-nowrap transition-opacity duration-150 ${
                                                    isActive
                                                        ? 'flex opacity-100'
                                                        : 'hidden group-hover/pin:flex'
                                                }`}
                                            >
                                                <div className="rounded-md border border-border/80 bg-popover px-2.5 py-1 text-[11px] font-medium text-popover-foreground shadow-lg backdrop-blur-md">
                                                    <span className="font-bold text-foreground">
                                                        H+{cluster.hari_lagi}
                                                    </span>
                                                    <span className="mx-1 text-muted-foreground">
                                                        •
                                                    </span>
                                                    <span
                                                        className="font-bold tabular-nums"
                                                        style={tokens.textStyle}
                                                    >
                                                        {cluster.count} Panen
                                                    </span>
                                                    <span className="ml-1.5 text-[10px] text-muted-foreground">
                                                        ({cluster.totalVolume})
                                                    </span>
                                                </div>
                                                <div className="size-1.5 -translate-y-1/2 rotate-45 border-r border-b border-border/80 bg-popover" />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Horizon Ticks (Hari Ini, H+7, H+14) */}
                            <div className="flex items-center justify-between px-0.5 text-[10px] text-muted-foreground">
                                <span>H+0 (Hari Ini)</span>
                                <span>H+7 (1 Minggu)</span>
                                <span>H+14 (2 Minggu)</span>
                            </div>
                        </div>

                        {/* List Item Pipeline Panen (Terkunci min-h agar tidak collapse) */}
                        <div className="mt-2 min-h-[164px] divide-y divide-border/60">
                            {currentUpcomingSlice.length === 0 ? (
                                <div className="flex h-[164px] items-center justify-center text-xs text-muted-foreground">
                                    Tidak ada jadwal panen dalam 14 hari ke
                                    depan.
                                </div>
                            ) : (
                                currentUpcomingSlice.map((harvest, idx) => {
                                    const horizonTokens = getHorizonColorTokens(
                                        harvest.hari_lagi,
                                    );
                                    const harvestKey =
                                        harvest.id || String(idx);
                                    const isClusterActive =
                                        activeClusterKey !== null &&
                                        activeClusterKey ===
                                            `day-${harvest.hari_lagi}`;

                                    return (
                                        <div
                                            key={harvestKey}
                                            className={`flex items-center justify-between rounded-lg px-2 py-2 text-xs transition-colors ${
                                                isClusterActive
                                                    ? 'bg-muted/60'
                                                    : 'hover:bg-muted/30'
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <div
                                                    className="flex size-6.5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold tabular-nums"
                                                    style={
                                                        horizonTokens.badgeStyle
                                                    }
                                                    title={`Estimasi panen: ${harvest.tanggal_estimasi}`}
                                                >
                                                    H+{harvest.hari_lagi}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-foreground">
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.JENIS_PRODUK
                                                            }
                                                            id={
                                                                harvest.jenis_id
                                                            }
                                                            nama={harvest.jenis}
                                                        >
                                                            {harvest.jenis}
                                                        </EntityLink>
                                                    </p>
                                                    <p className="truncate text-[10px] text-muted-foreground">
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.CHAPTER
                                                            }
                                                            id={
                                                                harvest.chapter_id
                                                            }
                                                            nama={
                                                                harvest.chapter_nama
                                                            }
                                                        >
                                                            {
                                                                harvest.chapter_nama
                                                            }
                                                        </EntityLink>{' '}
                                                        •{' '}
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.KECAMATAN
                                                            }
                                                            id={
                                                                harvest.kecamatan_id
                                                            }
                                                            nama={
                                                                harvest.kecamatan_nama
                                                            }
                                                        >
                                                            {
                                                                harvest.kecamatan_nama
                                                            }
                                                        </EntityLink>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <span className="text-xs font-bold text-foreground tabular-nums">
                                                    {harvest.estimasi_volume}
                                                </span>
                                                <span
                                                    className="rounded border px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                                                    style={
                                                        horizonTokens.badgeStyle
                                                    }
                                                >
                                                    {harvest.progres}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Micro-Pager Footer (Mempertahankan Densitas & Ketinggian Simetris Bab 9 DESIGN.md) */}
                        <div className="mt-2 flex h-7 items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground tabular-nums">
                            <span>
                                Menampilkan{' '}
                                <strong className="font-semibold text-foreground">
                                    {totalUpcoming === 0
                                        ? 0
                                        : `${pageStartIndex + 1}–${Math.min(
                                              pageStartIndex + ITEMS_PER_PAGE,
                                              totalUpcoming,
                                          )}`}
                                </strong>{' '}
                                dari{' '}
                                <strong className="font-semibold text-foreground">
                                    {totalUpcoming}
                                </strong>{' '}
                                jadwal
                            </span>
                            {totalUpcomingPages > 1 ? (
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        disabled={currentPage === 1}
                                        onClick={() =>
                                            setUpcomingPage((p) =>
                                                Math.max(1, p - 1),
                                            )
                                        }
                                        className="flex size-6 items-center justify-center rounded border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                                        aria-label="Jadwal sebelumnya"
                                    >
                                        <ChevronLeft className="size-3" />
                                    </button>
                                    <span className="px-1 text-[10px] font-medium text-muted-foreground">
                                        {currentPage}/{totalUpcomingPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={
                                            currentPage === totalUpcomingPages
                                        }
                                        onClick={() =>
                                            setUpcomingPage((p) =>
                                                Math.min(
                                                    totalUpcomingPages,
                                                    p + 1,
                                                ),
                                            )
                                        }
                                        className="flex size-6 items-center justify-center rounded border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
                                        aria-label="Jadwal berikutnya"
                                    >
                                        <ChevronRight className="size-3" />
                                    </button>
                                </div>
                            ) : (
                                <span className="text-[10px] text-muted-foreground">
                                    Horizon 14 Hari
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SupplyIntelligencePanel;
