import { Head, router, usePage } from '@inertiajs/react';
import {
    FileText,
    Check,
    X,
    Eye,
    Clock,
    Sprout,
    TreeDeciduous,
    Search,
    Download,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import type { PenyaringAktif } from '@/components/dashboard/active-filter-chips';
import { ActiveFilterChips } from '@/components/dashboard/active-filter-chips';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { PengajuanDetailDrawer } from '@/components/dashboard/forms/pengajuan-detail-drawer';
import { MobileFilterFab } from '@/components/dashboard/mobile-filter-fab';
import { ViewModeToggle } from '@/components/dashboard/view-mode-toggle';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ENTITY_KIND } from '@/constants/entity-links';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { penyaringUrlTanpaKontrol } from '@/lib/filter-aktif';
import { cleanKecamatan, exportToCsv, withFocusRow } from '@/lib/utils';
import { approve, reject } from '@/routes/pengajuan';
import type { ChapterPasar, Pengajuan } from '@/types/dashboard';

interface PusatPelaporanPageProps {
    pengajuan: Pengajuan[];
    chapters?: ChapterPasar[];
}

/** Nilai tab verifikasi. Satu sumber agar label dropdown dan penyaring cocok. */
const TAB_MENUNGGU = 'Perlu Verifikasi';
const TAB_SELESAI = 'Selesai';
const TAB_DITOLAK = 'Ditolak';

export default function PusatPelaporanPage({
    pengajuan = [],
    chapters: propChapters,
}: PusatPelaporanPageProps) {
    const page = usePage();
    const sharedChapters =
        (page.props.master as { chapters?: ChapterPasar[] } | undefined)
            ?.chapters ?? [];
    const chapters =
        propChapters && propChapters.length > 0 ? propChapters : sharedChapters;

    const {
        urlId,
        urlTab,
        urlSort,
        urlParams,
        setUrlParams,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        tableParams,
    } = useDashboardParams();

    const selectedChapterId =
        urlParams.get('chapter') || urlParams.get('chapter_pasar_id') || 'all';

    const selectedKecamatanId =
        urlParams.get('kecamatan') || urlParams.get('kecamatan_id') || 'all';

    const setSelectedChapterId = (chapterId: string) => {
        setUrlParams({
            chapter: chapterId === 'all' ? null : chapterId,
            chapter_pasar_id: null,
            page: null,
        });
    };

    /**
     * Tab bawaan mengikuti status pengajuan yang sedang dibuka lewat `?id=`,
     * supaya deep-link dari notifikasi mendarat di daftar yang relevan.
     */
    const defaultTab = useMemo(() => {
        if (!urlId) {
            return TAB_MENUNGGU;
        }

        const found = pengajuan.find((p) => p.id === urlId);

        if (!found) {
            return TAB_MENUNGGU;
        }

        if (found.status === 'disetujui') {
            return TAB_SELESAI;
        }

        if (found.status === 'ditolak') {
            return TAB_DITOLAK;
        }

        return TAB_MENUNGGU;
    }, [urlId, pengajuan]);

    // Tab dan urutan hidup di URL agar state pulih saat halaman dibuka ulang.
    const activeTab = urlTab ?? defaultTab;
    const setActiveTab = (tab: string) => setUrlParams({ tab });

    const sortBy = urlSort ?? 'waktu_desc';
    const setSortBy = (sort: string) => setUrlParams({ sort });

    const [selectedPengajuan, setSelectedPengajuan] =
        useState<Pengajuan | null>(() => {
            if (!urlId) {
                return null;
            }

            return pengajuan.find((p) => p.id === urlId) || null;
        });

    const [prevUrlId, setPrevUrlId] = useState<string | null>(urlId);

    if (urlId !== prevUrlId) {
        setPrevUrlId(urlId);

        if (urlId) {
            const found = pengajuan.find((p) => p.id === urlId);

            if (found) {
                setSelectedPengajuan(found);
            }
        }
    }

    const chapterFilteredList = useMemo(() => {
        return pengajuan.filter((item) => {
            if (selectedChapterId !== 'all') {
                const userChapId = item.user?.chapter_pasar_id;
                const panenChapId =
                    item.laporan_panen?.lahan?.kecamatan?.chapter_pasar_id;
                const tanamChapId =
                    item.laporan_tanam?.lahan?.kecamatan?.chapter_pasar_id;
                const bibitChapId =
                    item.laporan_bibit?.lahan?.kecamatan?.chapter_pasar_id;

                const matchChap =
                    userChapId === selectedChapterId ||
                    panenChapId === selectedChapterId ||
                    tanamChapId === selectedChapterId ||
                    bibitChapId === selectedChapterId;

                if (!matchChap) {
                    return false;
                }
            }

            if (selectedKecamatanId !== 'all') {
                const panenKecId = item.laporan_panen?.lahan?.kecamatan_id;
                const tanamKecId = item.laporan_tanam?.lahan?.kecamatan_id;
                const bibitKecId = item.laporan_bibit?.lahan?.kecamatan_id;

                const matchKec =
                    panenKecId === selectedKecamatanId ||
                    tanamKecId === selectedKecamatanId ||
                    bibitKecId === selectedKecamatanId;

                if (!matchKec) {
                    return false;
                }
            }

            return true;
        });
    }, [pengajuan, selectedChapterId, selectedKecamatanId]);

    const pendingCount = chapterFilteredList.filter(
        (p) => p.status === 'diajukan',
    ).length;
    const approvedCount = chapterFilteredList.filter(
        (p) => p.status === 'disetujui',
    ).length;
    const rejectedCount = chapterFilteredList.filter(
        (p) => p.status === 'ditolak',
    ).length;

    const filteredPengajuan = useMemo(() => {
        let list = chapterFilteredList.filter((item) => {
            if (
                activeTab.startsWith('Menunggu') ||
                activeTab === TAB_MENUNGGU
            ) {
                return item.status === 'diajukan';
            }

            if (activeTab.startsWith('Selesai') || activeTab === TAB_SELESAI) {
                return item.status === 'disetujui';
            }

            if (activeTab.startsWith('Ditolak') || activeTab === TAB_DITOLAK) {
                return item.status === 'ditolak';
            }

            return true;
        });

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((p) => {
                const matchName = (p.user?.nama || '')
                    .toLowerCase()
                    .includes(q);
                const matchType = (p.tipe_pengajuan || '')
                    .toLowerCase()
                    .includes(q);

                return matchName || matchType;
            });
        }

        const sorted = [...list];

        switch (sortBy) {
            case 'waktu_desc':
                sorted.sort((a, b) =>
                    (b.created_at || '').localeCompare(a.created_at || ''),
                );
                break;
            case 'waktu_asc':
                sorted.sort((a, b) =>
                    (a.created_at || '').localeCompare(b.created_at || ''),
                );
                break;
            case 'petani_asc':
                sorted.sort((a, b) =>
                    (a.user?.nama || '').localeCompare(b.user?.nama || ''),
                );
                break;
        }

        // Baris target deep-link tidak boleh tersapu tab, penyaring, maupun urutan.
        return withFocusRow(pengajuan, sorted, urlId);
    }, [chapterFilteredList, pengajuan, activeTab, searchQuery, sortBy, urlId]);

    /**
     * Halaman ini menyaring chapter dan kecamatan dari URL, tetapi hanya
     * chapter yang punya pemilih. Kecamatan — dari tautan entitas atau tautan
     * lama `kecamatan_id` — diseleksi di luar halaman ini, jadi chip di baris
     * alat yang menyebutnya sekaligus menyediakan jalan keluarnya.
     */
    const chipsSaring: PenyaringAktif[] = useMemo(
        () =>
            penyaringUrlTanpaKontrol(urlParams, ['chapter'], (kunci, nilai) => {
                if (kunci !== 'kecamatan' && kunci !== 'kecamatan_id') {
                    return null;
                }

                const kecamatan = chapters
                    .flatMap((c) => c.kecamatan ?? [])
                    .find((k) => k.id === nilai);

                return kecamatan ? cleanKecamatan(kecamatan.nama) : null;
            }).map((saring) => ({
                kunci: saring.kunci,
                label: saring.label,
                nilai: saring.nilaiTampil,
                onLepas: () =>
                    setUrlParams({ [saring.kunci]: null, page: null }),
            })),
        [urlParams, chapters, setUrlParams],
    );

    const handleQuickApprove = (id: string) => {
        router.post(approve.url(id), {}, { preserveScroll: true });
    };

    const handleQuickReject = (id: string) => {
        router.post(reject.url(id), {}, { preserveScroll: true });
    };

    const handleExport = () => {
        const headers = [
            'ID Pengajuan',
            'Pengirim Petani',
            'Tipe Pengajuan',
            'Ringkasan',
            'Status',
            'Tanggal Dibuat',
        ];
        const rows = filteredPengajuan.map((item) => {
            const tipe =
                item.tipe_pengajuan === 'laporan_panen'
                    ? 'Laporan Panen'
                    : item.tipe_pengajuan === 'laporan_tanam'
                      ? 'Laporan Tanam'
                      : item.tipe_pengajuan === 'laporan_bibit'
                        ? 'Laporan Bibit'
                        : 'Perubahan Data';
            const detail =
                item.tipe_pengajuan === 'laporan_panen'
                    ? `${item.laporan_panen?.penanaman?.nama_jenis || 'Panen'} (${item.laporan_panen?.jumlah_panen || 0} Kg)`
                    : item.tipe_pengajuan === 'laporan_tanam'
                      ? `${item.laporan_tanam?.penanaman?.nama_jenis || 'Tanam'} (${item.laporan_tanam?.tanggal_laporan || '-'})`
                      : item.tipe_pengajuan === 'laporan_bibit'
                        ? `${item.laporan_bibit?.bibit_pohon?.nama_jenis || 'Bibit Pohon'} (${item.laporan_bibit?.bibit_pohon?.tinggi_bibit_cm || 0} cm)`
                        : 'Perubahan Atribut';

            return [
                item.id,
                item.user?.nama || 'Petani',
                tipe,
                detail,
                item.status,
                item.created_at || '-',
            ];
        });
        exportToCsv('data_pelaporan_pengajuan', headers, rows);
    };

    const columns: TableColumn<Pengajuan>[] = [
        {
            key: 'tanggal',
            label: 'Tanggal Masuk',
            width: '16%',
            render: (item) => (
                <div className="flex items-center gap-1.5 text-xs text-foreground tabular-nums">
                    <Clock className="size-3 text-muted-foreground" />
                    <span>{item.created_at || '-'}</span>
                </div>
            ),
        },
        {
            key: 'user',
            label: 'Petani Pengirim',
            width: '24%',
            render: (item) => (
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
                        {item.user?.nama
                            ? item.user.nama.charAt(0).toUpperCase()
                            : 'P'}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            <EntityLink
                                kind={ENTITY_KIND.PETANI}
                                id={item.user_id}
                                nama={item.user?.nama}
                            >
                                {item.user?.nama || 'Petani'}
                            </EntityLink>
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                            {item.user?.email || '-'}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            key: 'tipe',
            label: 'Jenis Laporan',
            width: '22%',
            render: (item) => {
                const isPanen = item.tipe_pengajuan === 'laporan_panen';
                const isTanam = item.tipe_pengajuan === 'laporan_tanam';
                const isBibit = item.tipe_pengajuan === 'laporan_bibit';

                return (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        {isBibit ? (
                            <TreeDeciduous className="size-3.5 text-primary" />
                        ) : isPanen || isTanam ? (
                            <Sprout className="size-3.5 text-primary" />
                        ) : (
                            <FileText className="size-3.5 text-muted-foreground" />
                        )}
                        <span>
                            {isPanen
                                ? 'Laporan Panen'
                                : isTanam
                                  ? 'Laporan Tanam'
                                  : isBibit
                                    ? 'Laporan Bibit'
                                    : 'Perubahan Data'}
                        </span>
                    </span>
                );
            },
        },
        {
            key: 'detail',
            label: 'Ringkasan Laporan',
            width: '20%',
            render: (item) => {
                if (
                    item.tipe_pengajuan === 'laporan_panen' &&
                    item.laporan_panen
                ) {
                    return (
                        <div className="text-xs tabular-nums">
                            <span className="block truncate font-semibold text-foreground">
                                {item.laporan_panen.penanaman?.nama_jenis ||
                                    item.laporan_panen.produk?.nama_jenis ||
                                    'Hasil Panen'}
                            </span>
                            <span className="text-[11px] font-bold text-primary">
                                Volume: {item.laporan_panen.jumlah_panen} Kg
                            </span>
                        </div>
                    );
                }

                if (
                    item.tipe_pengajuan === 'laporan_tanam' &&
                    item.laporan_tanam
                ) {
                    return (
                        <div className="text-xs">
                            <span className="block truncate font-semibold text-foreground">
                                {item.laporan_tanam.penanaman?.nama_jenis ||
                                    'Laporan Tanam'}
                            </span>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                                Tgl: {item.laporan_tanam.tanggal_laporan}
                            </span>
                        </div>
                    );
                }

                if (
                    item.tipe_pengajuan === 'laporan_bibit' &&
                    item.laporan_bibit
                ) {
                    return (
                        <div className="text-xs">
                            <span className="block truncate font-semibold text-foreground">
                                {item.laporan_bibit.bibit_pohon?.nama_jenis ||
                                    'Bibit Pohon'}
                            </span>
                            <span className="text-[11px] font-bold text-primary tabular-nums">
                                Tinggi:{' '}
                                {item.laporan_bibit.bibit_pohon
                                    ?.tinggi_bibit_cm ?? 0}{' '}
                                cm
                            </span>
                        </div>
                    );
                }

                if (
                    item.tipe_pengajuan === 'perubahan_data' &&
                    item.perubahan_data
                ) {
                    return (
                        <div className="text-xs text-muted-foreground">
                            <span className="block truncate">
                                Penyesuaian jenis produk / data tanam
                            </span>
                        </div>
                    );
                }

                return <span className="text-xs text-muted-foreground">-</span>;
            },
        },
        {
            key: 'status',
            label: 'Status',
            width: '18%',
            render: (item) => {
                if (item.status === 'disetujui') {
                    return (
                        <span className="inline-flex items-center gap-1 rounded-md border border-status-success-border bg-status-success px-2 py-0.5 text-[10px] font-bold text-status-success-foreground">
                            Disetujui
                        </span>
                    );
                }

                if (item.status === 'ditolak') {
                    return (
                        <span className="inline-flex items-center gap-1 rounded-md border border-status-danger-border bg-status-danger px-2 py-0.5 text-[10px] font-bold text-status-danger-foreground">
                            Ditolak
                        </span>
                    );
                }

                return (
                    <span className="inline-flex items-center gap-1 rounded-md border border-status-warning-border bg-status-warning px-2 py-0.5 text-[10px] font-bold text-status-warning-foreground">
                        Diajukan
                    </span>
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '14%',
            render: (item) => (
                <div className="flex items-center justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => setSelectedPengajuan(item)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Tinjau Detail"
                    >
                        <Eye className="size-3.5" />
                    </button>

                    {item.status === 'diajukan' && (
                        <>
                            <button
                                type="button"
                                onClick={() => handleQuickApprove(item.id)}
                                className="rounded-md bg-primary p-1.5 text-primary-foreground transition-colors hover:bg-primary/90"
                                title="Setujui Pengajuan"
                            >
                                <Check className="size-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleQuickReject(item.id)}
                                className="rounded-md border border-status-danger-border bg-status-danger p-1.5 text-status-danger-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground"
                                title="Tolak Pengajuan"
                            >
                                <X className="size-3.5" />
                            </button>
                        </>
                    )}
                </div>
            ),
        },
    ];

    const renderGridCards = () => (
        <div className="grid min-h-[460px] grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPengajuan.map((item) => {
                const isPanen = item.tipe_pengajuan === 'laporan_panen';
                const isTanam = item.tipe_pengajuan === 'laporan_tanam';
                const isBibit = item.tipe_pengajuan === 'laporan_bibit';
                const isApproved = item.status === 'disetujui';
                const isRejected = item.status === 'ditolak';

                return (
                    <div
                        key={item.id}
                        className={`flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm ${
                            urlId === item.id ? 'row-focus-flash' : ''
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                                <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    {isBibit ? (
                                        <TreeDeciduous className="size-3.5" />
                                    ) : isPanen || isTanam ? (
                                        <Sprout className="size-3.5" />
                                    ) : (
                                        <FileText className="size-3.5" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-xs font-bold text-foreground">
                                        {isPanen
                                            ? 'Laporan Panen'
                                            : isTanam
                                              ? 'Laporan Tanam'
                                              : isBibit
                                                ? 'Laporan Bibit'
                                                : 'Perubahan Data'}
                                    </h3>
                                    <span className="text-[10px] text-muted-foreground tabular-nums">
                                        {item.created_at || '-'}
                                    </span>
                                </div>
                            </div>

                            <span
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                    isApproved
                                        ? 'border-status-success-border bg-status-success text-status-success-foreground'
                                        : isRejected
                                          ? 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                                          : 'border-status-warning-border bg-status-warning text-status-warning-foreground'
                                }`}
                            >
                                {isApproved
                                    ? 'Disetujui'
                                    : isRejected
                                      ? 'Ditolak'
                                      : 'Diajukan'}
                            </span>
                        </div>

                        <div className="border-t border-border/60 pt-2 text-xs text-muted-foreground">
                            <span className="text-[10px] font-semibold">
                                Petani Pengirim:
                            </span>
                            <p className="mt-0.5 truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={item.user_id}
                                    nama={item.user?.nama}
                                >
                                    {item.user?.nama || '-'}
                                </EntityLink>{' '}
                                ({item.user?.email || '-'})
                            </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-border/60 pt-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedPengajuan(item)}
                                className="h-7 gap-1 text-xs font-semibold"
                            >
                                <Eye className="size-3.5" />
                                <span>Tinjau Laporan</span>
                            </Button>

                            {item.status === 'diajukan' && (
                                <div className="flex items-center gap-1">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                            handleQuickReject(item.id)
                                        }
                                        className="h-7 w-7 p-0 text-status-danger-foreground hover:bg-status-danger"
                                        title="Tolak"
                                    >
                                        <X className="size-3.5" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            handleQuickApprove(item.id)
                                        }
                                        className="h-7 w-7 bg-primary p-0 text-primary-foreground"
                                        title="Setujui"
                                    >
                                        <Check className="size-3.5" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return (
        <DashboardLayout>
            <Head title="Pusat Pelaporan - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header (Baris 1) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                            Pusat Pelaporan
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Verifikasi laporan tanam, panen, dan permohonan ubah
                            data petani.
                        </p>
                    </div>
                </div>

                {/* 2. Unified Data Toolbar (Desktop Only) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex h-8.5 w-52 items-center sm:w-64">
                            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama pengirim atau jenis laporan..."
                                className="h-full w-full rounded-lg border border-border/80 bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-hidden"
                            />
                        </div>

                        {/* Filter Status Select */}
                        <SearchableSelect
                            value={activeTab}
                            onChange={setActiveTab}
                            options={[
                                {
                                    value: TAB_MENUNGGU,
                                    label: `Menunggu (${pendingCount})`,
                                },
                                {
                                    value: TAB_SELESAI,
                                    label: `Selesai (${approvedCount})`,
                                },
                                {
                                    value: TAB_DITOLAK,
                                    label: `Ditolak (${rejectedCount})`,
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-40 sm:w-44"
                            placeholder="Status Verifikasi"
                        />

                        {/* Filter Chapter Select */}
                        {chapters.length > 0 && (
                            <SearchableSelect
                                value={selectedChapterId}
                                onChange={setSelectedChapterId}
                                options={[
                                    { value: 'all', label: 'Semua Chapter' },
                                    ...chapters.map((c) => ({
                                        value: c.id,
                                        label: c.nama.startsWith('Chapter')
                                            ? c.nama
                                            : `Chapter ${c.nama}`,
                                    })),
                                ]}
                                size="sm"
                                clearable={false}
                                className="w-40 sm:w-48"
                                placeholder="Semua Chapter"
                            />
                        )}

                        {/* Sorting Dropdown */}
                        <SearchableSelect
                            value={sortBy}
                            onChange={setSortBy}
                            options={[
                                { value: 'waktu_desc', label: 'Waktu Terbaru' },
                                { value: 'waktu_asc', label: 'Waktu Terlama' },
                                {
                                    value: 'petani_asc',
                                    label: 'Nama Petani (A-Z)',
                                },
                            ]}
                            size="sm"
                            clearable={false}
                            className="w-36 sm:w-40"
                            placeholder="Urutkan..."
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExport}
                            className="h-8.5 gap-2 rounded-lg border border-border/80 bg-card px-2.5 text-xs font-normal text-foreground shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40 sm:text-xs"
                        >
                            <Download className="size-3.5 shrink-0 text-muted-foreground" />
                            <span>Ekspor CSV</span>
                        </Button>

                        {/* Dual Mode Toggle */}
                        <ViewModeToggle
                            viewMode={viewMode}
                            onChange={setViewMode}
                        />
                    </div>
                </div>

                {/* Mobile Filter FAB & Bottom Sheet */}
                <MobileFilterFab
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Cari nama pengirim / laporan..."
                    filters={[
                        {
                            id: 'status',
                            label: 'Status Verifikasi',
                            value: activeTab,
                            onChange: setActiveTab,
                            options: [
                                {
                                    value: TAB_MENUNGGU,
                                    label: `Menunggu (${pendingCount})`,
                                },
                                {
                                    value: TAB_SELESAI,
                                    label: `Selesai (${approvedCount})`,
                                },
                                {
                                    value: TAB_DITOLAK,
                                    label: `Ditolak (${rejectedCount})`,
                                },
                            ],
                        },
                        ...(chapters.length > 0
                            ? [
                                  {
                                      id: 'chapter',
                                      label: 'Chapter Pasar',
                                      value: selectedChapterId,
                                      onChange: setSelectedChapterId,
                                      options: [
                                          {
                                              value: 'all',
                                              label: 'Semua Chapter',
                                          },
                                          ...chapters.map((c) => ({
                                              value: c.id,
                                              label: c.nama.startsWith(
                                                  'Chapter',
                                              )
                                                  ? c.nama
                                                  : `Chapter ${c.nama}`,
                                          })),
                                      ],
                                  },
                              ]
                            : []),
                    ]}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    sortOptions={[
                        { value: 'waktu_desc', label: 'Waktu Terbaru' },
                        { value: 'waktu_asc', label: 'Waktu Terlama' },
                        { value: 'petani_asc', label: 'Nama Petani (A-Z)' },
                    ]}
                    onReset={() => {
                        setActiveTab(TAB_MENUNGGU);
                        setSelectedChapterId('all');
                        setSortBy('waktu_desc');
                    }}
                />

                <FocusTargetNotice urlId={urlId} sumber={pengajuan} />

                {/* 3. Main Data Presentation: Table vs Grid on Desktop, Always Grid on Mobile */}
                <div className="flex flex-col gap-3">
                    <ActiveFilterChips saring={chipsSaring} />

                    {viewMode === 'table' ? (
                        <>
                            <div className="hidden md:block">
                                <DataTable
                                    columns={columns}
                                    data={filteredPengajuan}
                                    hideSearch={true}
                                    itemsPerPage={8}
                                    {...tableParams}
                                />
                            </div>
                            <div className="md:hidden">{renderGridCards()}</div>
                        </>
                    ) : (
                        renderGridCards()
                    )}
                </div>
            </div>

            {/* Modal Drawer Detail Pengajuan (Figma 14:5069) */}
            <PengajuanDetailDrawer
                isOpen={Boolean(selectedPengajuan)}
                onClose={() => setSelectedPengajuan(null)}
                pengajuan={selectedPengajuan}
            />
        </DashboardLayout>
    );
}
