import { Head, router, usePage } from '@inertiajs/react';
import {
    Sprout,
    Layers,
    Clock,
    CheckCircle2,
    ExternalLink,
    ClipboardCheck,
    Edit2,
    Trash2,
    Eye,
    TreeDeciduous,
    CalendarPlus,
    FileEdit,
    Plus,
    Download,
    MapPin,
    Calendar,
    ChevronDown,
    QrCode,
} from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import type { TableColumn } from '@/components/dashboard/data-table';
import { DataTable } from '@/components/dashboard/data-table';
import { DeleteConfirmationModal } from '@/components/dashboard/delete-confirmation-modal';
import { FocusTargetNotice } from '@/components/dashboard/focus-target-notice';
import { LaporanBibitDrawer } from '@/components/dashboard/forms/laporan-bibit-drawer';
import { LaporanPanenDrawer } from '@/components/dashboard/forms/laporan-panen-drawer';
import { LaporanTanamDrawer } from '@/components/dashboard/forms/laporan-tanam-drawer';
import { PengajuanDetailDrawer } from '@/components/dashboard/forms/pengajuan-detail-drawer';
import { PerubahanDataDrawer } from '@/components/dashboard/forms/perubahan-data-drawer';
import { SiklusTanamDrawer } from '@/components/dashboard/forms/siklus-tanam-drawer';
import { LahanCard } from '@/components/dashboard/lahan-card';
import { LahanDetailDrawer } from '@/components/dashboard/lahan-detail-drawer';
import { SiklusTanamCard } from '@/components/dashboard/siklus-tanam-card';
import { SiklusTanamDetailDrawer } from '@/components/dashboard/siklus-tanam-detail-drawer';
import { StatCard } from '@/components/dashboard/stat-card';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    LABEL_METODE_PERBANYAKAN,
    PARAM_FOCUS,
    PARAM_ID,
    TAB_RINGKASAN_PETANI,
    labelStatusBibit,
} from '@/constants';
import { ENTITY_KIND } from '@/constants/entity-links';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import {
    exportToCsv,
    getProgressColorTokens,
    getHorizonColorTokens,
    withFocusRow,
} from '@/lib/utils';
import { destroy } from '@/routes/siklus-tanam';
import type {
    Penanaman,
    Pengajuan,
    Lahan,
    JenisProduk,
    KategoriProduk,
    User,
    NotificationItem,
    BibitPohon,
    Produk,
} from '@/types/dashboard';

interface PetaniDashboardProps {
    penanaman?: Penanaman[];
    produk?: Penanaman[];
    pengajuan?: Pengajuan[];
    notifications?: NotificationItem[];
    lahans?: Lahan[];
    jenisProduks?: JenisProduk[];
}

export default function PetaniDashboard({
    penanaman: propPenanaman,
    produk: propProduk,
    pengajuan: propPengajuan,
    notifications: propNotifications,
    lahans: propLahans,
    jenisProduks: propJenis,
}: PetaniDashboardProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const sharedMaster = page.props.master ?? {};
    const sharedNotifications = page.props.notifications ?? [];

    const myLahans = useMemo(() => {
        const list: Lahan[] = propLahans || sharedMaster.lahans || [];

        if (!authUser) {
            return list;
        }

        return list.filter((l) => l.user_id === authUser.id);
    }, [propLahans, sharedMaster.lahans, authUser]);

    const totalLuasLahan = useMemo(() => {
        const sum = myLahans.reduce((acc, l) => {
            const luas = parseFloat(String(l.luas_lahan)) || 0;

            return acc + luas;
        }, 0);

        return Math.round(sum * 10) / 10;
    }, [myLahans]);

    const jenisProduks: JenisProduk[] =
        propJenis || sharedMaster.jenisProduks || [];
    const kategoriProduks: KategoriProduk[] =
        sharedMaster.kategoriProduks || [];

    const penanamanList: Penanaman[] = useMemo(
        () => propPenanaman || propProduk || [],
        [propPenanaman, propProduk],
    );

    const notifications = propNotifications || sharedNotifications;

    const bibitPohons: BibitPohon[] = useMemo(
        () => sharedMaster.bibitPohons || [],
        [sharedMaster.bibitPohons],
    );

    const pengajuanList = useMemo(() => {
        if (propPengajuan && propPengajuan.length > 0) {
            return propPengajuan;
        }

        return notifications.map((n) => ({
            id: n.pengajuan_id || n.id,
            user_id: authUser?.id || '',
            tipe_pengajuan: n.type as
                | 'laporan_panen'
                | 'laporan_tanam'
                | 'laporan_bibit'
                | 'perubahan_data',
            status: 'diajukan' as const,
            created_at: n.time_ago || 'Baru saja',
            user: authUser,
            laporan_panen:
                n.type === 'laporan_panen'
                    ? {
                          id: n.id,
                          pengajuan_id: n.id,
                          lahan_id: '',
                          tanggal_laporan: '',
                          jumlah_panen: 0,
                      }
                    : undefined,
        })) as Pengajuan[];
    }, [propPengajuan, notifications, authUser]);

    // Sinkronisasi aksi deeplink URL
    const urlParams = useMemo(() => {
        try {
            return new URL(page.url, 'http://localhost').searchParams;
        } catch {
            return new URLSearchParams();
        }
    }, [page.url]);

    const urlTabParam = urlParams.get('tab');
    const [activeMainTab, setActiveMainTab] = useState<
        'siklus' | 'lahan' | 'pengajuan'
    >(() => {
        if (urlTabParam === TAB_RINGKASAN_PETANI.LAHAN) {
            return 'lahan';
        }

        if (urlTabParam === TAB_RINGKASAN_PETANI.PENGAJUAN) {
            return 'pengajuan';
        }

        return 'siklus';
    });

    const [prevTabParam, setPrevTabParam] = useState<string | null>(
        urlTabParam,
    );

    if (urlTabParam !== prevTabParam) {
        setPrevTabParam(urlTabParam);

        if (urlTabParam === TAB_RINGKASAN_PETANI.LAHAN) {
            setActiveMainTab('lahan');
        } else if (urlTabParam === TAB_RINGKASAN_PETANI.PENGAJUAN) {
            setActiveMainTab('pengajuan');
        } else if (urlTabParam === TAB_RINGKASAN_PETANI.SIKLUS) {
            setActiveMainTab('siklus');
        }
    }

    /**
     * Tab utama ikut hidup di URL, sama seperti kontrol halaman lain.
     *
     * Tanpa ini, tautan `?tab=lahan` dari registri tautan entitas hanya berlaku
     * sekali: pilihan tab di layar tidak menimpanya, sehingga URL dan isi layar
     * berselisih dan tab yang sedang dibuka tidak bisa dibagikan.
     */
    const gantiMainTab = (tab: 'siklus' | 'lahan' | 'pengajuan') => {
        setActiveMainTab(tab);

        const params = new URLSearchParams(urlParams);
        const nilai =
            tab === 'lahan'
                ? TAB_RINGKASAN_PETANI.LAHAN
                : tab === 'pengajuan'
                  ? TAB_RINGKASAN_PETANI.PENGAJUAN
                  : TAB_RINGKASAN_PETANI.SIKLUS;

        params.set('tab', nilai);

        const query = params.toString();
        const base = page.url.split('?')[0];

        router.get(
            query ? `${base}?${query}` : base,
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    // Modal & Drawer States
    const [isSiklusTanamDrawerOpen, setIsSiklusTanamDrawerOpen] =
        useState(false);
    const [isLaporanPanenDrawerOpen, setIsLaporanPanenDrawerOpen] =
        useState(false);
    const [isLaporanTanamDrawerOpen, setIsLaporanTanamDrawerOpen] =
        useState(false);
    const [isLaporanBibitDrawerOpen, setIsLaporanBibitDrawerOpen] =
        useState(false);
    const [selectedBibitIdForForm, setSelectedBibitIdForForm] =
        useState<string>('');
    const [bibitSearchQuery, setBibitSearchQuery] = useState('');
    const [activeBibitTab, setActiveBibitTab] = useState<string>('Semua');
    const [isPerubahanDataDrawerOpen, setIsPerubahanDataDrawerOpen] =
        useState(false);
    const [selectedSiklusDetail, setSelectedSiklusDetail] =
        useState<Produk | null>(null);

    const urlAction = urlParams.get('action');
    const urlPengajuanId =
        urlParams.get('pengajuan_id') ||
        (urlTabParam === TAB_RINGKASAN_PETANI.LAHAN
            ? null
            : urlParams.get(PARAM_ID));

    /**
     * Tautan langsung ke satu petak lahan. Petani Mitra tidak punya halaman
     * Data Lahan, sehingga registri tautan entitas mengarahkannya ke seksi
     * Lahan pada Ringkasan ini sendiri dengan `tab=lahan`.
     */
    const urlLahanId =
        urlTabParam === TAB_RINGKASAN_PETANI.LAHAN
            ? urlParams.get(PARAM_ID)
            : null;

    /**
     * Drawer dibuka sejak render pertama dari `id` di URL.
     *
     * Penjaga perubahan di bawah hanya menangkap `id` yang berubah setelah
     * halaman hidup; tanpa penginisialisasi ini, tautan entitas yang mendarat
     * di Ringkasan tidak membuka apa pun dan barisnya hanya tersorot.
     */
    const [selectedPengajuan, setSelectedPengajuan] =
        useState<Pengajuan | null>(
            () => pengajuanList.find((p) => p.id === urlPengajuanId) ?? null,
        );
    const [selectedLahanDetail, setSelectedLahanDetail] =
        useState<Lahan | null>(
            () => myLahans.find((l) => l.id === urlLahanId) ?? null,
        );

    const [prevUrlAction, setPrevUrlAction] = useState<string | null>(
        urlAction,
    );

    if (urlAction !== prevUrlAction) {
        setPrevUrlAction(urlAction);

        if (urlAction === 'tanam' || urlAction === 'laporan-tanam') {
            setIsLaporanTanamDrawerOpen(true);
        } else if (urlAction === 'panen' || urlAction === 'laporan-panen') {
            setIsLaporanPanenDrawerOpen(true);
        } else if (urlAction === 'bibit' || urlAction === 'laporan-bibit') {
            setIsLaporanBibitDrawerOpen(true);
        } else if (urlAction === 'ubah-data') {
            setIsPerubahanDataDrawerOpen(true);
        } else if (urlAction === 'catat-tanam' || urlAction === 'siklus') {
            setIsSiklusTanamDrawerOpen(true);
        }
    }

    const [prevUrlPengajuanId, setPrevUrlPengajuanId] = useState<string | null>(
        urlPengajuanId,
    );

    if (urlPengajuanId !== prevUrlPengajuanId) {
        setPrevUrlPengajuanId(urlPengajuanId);

        if (urlPengajuanId) {
            const found = pengajuanList.find((p) => p.id === urlPengajuanId);

            if (found) {
                setSelectedPengajuan(found);
            }
        }
    }

    const [editingPenanaman, setEditingPenanaman] = useState<Penanaman | null>(
        null,
    );
    const [deletingPenanaman, setDeletingPenanaman] =
        useState<Penanaman | null>(null);
    const [selectedPenanamanIdForForm, setSelectedPenanamanIdForForm] =
        useState<string>('');
    // Sorotan tombol Ubah memakai parameter `focus` yang sama dengan halaman
    // lain (kamus bab 16); sebelumnya halaman ini membaca nilai yang tidak
    // pernah ditulis siapa pun.
    const [highlightEdit, setHighlightEdit] = useState(
        () => urlParams.get('focus') === PARAM_FOCUS.UBAH,
    );

    useEffect(() => {
        if (highlightEdit) {
            const timer = setTimeout(() => setHighlightEdit(false), 1800);

            return () => clearTimeout(timer);
        }
    }, [highlightEdit]);

    const [activePenanamanTab, setActivePenanamanTab] =
        useState<string>('Semua');
    const [penanamanSearchQuery, setPenanamanSearchQuery] = useState('');
    const [activePengajuanTab, setActivePengajuanTab] =
        useState<string>('Semua');
    const [lahanSearchQuery, setLahanSearchQuery] = useState('');
    const [activeLahanTab, setActiveLahanTab] = useState<string>('Semua');

    const totalSiklusAktif = penanamanList.length;
    const siapPanenCount = penanamanList.filter(
        (p) => (p.progress_tanam || 0) >= 100 || p.status_stok === 'Tersedia',
    ).length;
    const pendingPengajuanCount = notifications.filter(
        (n) => n.is_unread,
    ).length;

    // Mini Pipeline Intelijen Panen Petani
    const readyStockItems = useMemo(() => {
        return penanamanList.filter(
            (p) =>
                (p.progress_tanam || 0) >= 100 || p.status_stok === 'Tersedia',
        );
    }, [penanamanList]);

    const upcomingHarvestItems = useMemo(() => {
        return penanamanList
            .filter((p) => {
                const sisa = p.sisa_hari;

                return (
                    sisa !== null &&
                    sisa !== undefined &&
                    sisa >= 0 &&
                    sisa <= 14 &&
                    (p.progress_tanam || 0) < 100
                );
            })
            .sort((a, b) => (a.sisa_hari ?? 0) - (b.sisa_hari ?? 0));
    }, [penanamanList]);

    // Data Penanaman Terfilter
    const filteredPenanaman = useMemo(() => {
        return penanamanList.filter((item) => {
            const isReady =
                (item.progress_tanam || 0) >= 100 ||
                item.status_stok === 'Tersedia';

            if (activePenanamanTab === 'Tersedia' && !isReady) {
                return false;
            }

            if (activePenanamanTab === 'Menunggu Panen' && isReady) {
                return false;
            }

            if (penanamanSearchQuery.trim()) {
                const q = penanamanSearchQuery.toLowerCase();
                const matchName = item.nama_jenis.toLowerCase().includes(q);
                const matchLahan = (item.lahan?.nama_lahan || '')
                    .toLowerCase()
                    .includes(q);

                if (!matchName && !matchLahan) {
                    return false;
                }
            }

            return true;
        });
    }, [penanamanList, activePenanamanTab, penanamanSearchQuery]);

    // Data Bibit Terfilter
    const filteredBibit = useMemo(() => {
        return bibitPohons.filter((item) => {
            // Status bibit adalah status verifikasi (kamus bab 5.2), bukan
            // status stok, jadi tab memakai label verifikasi apa adanya.
            if (
                activeBibitTab !== 'Semua' &&
                item.status !== activeBibitTab.toLowerCase()
            ) {
                return false;
            }

            if (bibitSearchQuery.trim()) {
                const q = bibitSearchQuery.toLowerCase();
                const matchName = (item.nama_jenis || '')
                    .toLowerCase()
                    .includes(q);
                const matchLahan = (item.lahan?.nama_lahan || '')
                    .toLowerCase()
                    .includes(q);

                if (!matchName && !matchLahan) {
                    return false;
                }
            }

            return true;
        });
    }, [bibitPohons, activeBibitTab, bibitSearchQuery]);

    // Data Lahan Terfilter
    const filteredLahans = useMemo(() => {
        const result = myLahans.filter((item) => {
            const status = item.status_lahan || 'aktif';

            if (activeLahanTab === 'Aktif' && status !== 'aktif') {
                return false;
            }

            if (
                activeLahanTab === 'Belum Verifikasi' &&
                status !== 'belum_verifikasi'
            ) {
                return false;
            }

            if (activeLahanTab === 'Inaktif' && status !== 'inaktif') {
                return false;
            }

            if (lahanSearchQuery.trim()) {
                const q = lahanSearchQuery.toLowerCase();
                const matchNama = (item.nama_lahan || '')
                    .toLowerCase()
                    .includes(q);
                const matchKec = (item.kecamatan?.nama || '')
                    .toLowerCase()
                    .includes(q);

                if (!matchNama && !matchKec) {
                    return false;
                }
            }

            return true;
        });

        // Tautan entitas mengarahkan petani ke seksi Lahan dengan `id` (kamus
        // bab 16); baris target tidak boleh tersapu tab maupun pencarian.
        return withFocusRow(myLahans, result, urlLahanId);
    }, [myLahans, activeLahanTab, lahanSearchQuery, urlLahanId]);

    // Data Pengajuan Terfilter
    const filteredPengajuan = useMemo(() => {
        const result = pengajuanList.filter((item) => {
            if (
                activePengajuanTab === 'Diajukan' &&
                item.status !== 'diajukan'
            ) {
                return false;
            }

            if (
                activePengajuanTab === 'Disetujui' &&
                item.status !== 'disetujui'
            ) {
                return false;
            }

            if (activePengajuanTab === 'Ditolak' && item.status !== 'ditolak') {
                return false;
            }

            return true;
        });

        // Petani tidak punya halaman Pusat Pelaporan, jadi pengajuannya dibuka
        // dari seksi Ringkasan ini (`tab=pengajuan&id=`, kamus bab 16). Baris
        // target tidak boleh tersapu tab status.
        return withFocusRow(pengajuanList, result, urlPengajuanId);
    }, [pengajuanList, activePengajuanTab, urlPengajuanId]);

    const farmerName = authUser?.nama || 'Petani Mitra';
    const kelompokTani = authUser?.kelompok_tani;
    const chapterName = authUser?.chapter_pasar?.nama;

    const formatLahanCode = (lahan: Lahan, index: number) => {
        const kecNama = lahan.kecamatan?.nama || 'BMS';
        const code = kecNama.substring(0, 3).toUpperCase();
        const num = String(index + 1).padStart(3, '0');

        return `L-${code}-${num}`;
    };

    const [prevUrlLahanId, setPrevUrlLahanId] = useState<string | null>(
        urlLahanId,
    );

    if (urlLahanId !== prevUrlLahanId) {
        setPrevUrlLahanId(urlLahanId);

        if (urlLahanId) {
            const idx = myLahans.findIndex((l) => l.id === urlLahanId);

            if (idx !== -1) {
                setSelectedLahanDetail(myLahans[idx]);
            }
        }
    }

    const handleExportPenanaman = () => {
        const headers = [
            'Jenis Produk',
            'Kategori',
            'Lahan',
            'Luas (m²)',
            'Populasi',
            'Progres (%)',
            'Estimasi Panen',
            'Status Panen',
            'Status Verifikasi',
        ];
        const rows = filteredPenanaman.map((p) => [
            p.nama_jenis,
            p.jenis_produk?.kategori_produk?.nama_kategori || 'Pangan',
            p.lahan?.nama_lahan || '-',
            p.lahan?.luas_lahan || 0,
            p.populasi || 0,
            Math.round(p.progress_tanam || 0),
            p.estimasi_panen || '-',
            p.status_stok || '-',
            p.status || 'diajukan',
        ]);
        exportToCsv('siklus_tanam_petani', headers, rows);
    };

    const handleExportLahan = () => {
        const headers = [
            'Kode Lahan',
            'Nama Lahan',
            'Luas (m²)',
            'Kapasitas',
            'Status',
            'Kecamatan',
        ];
        const rows = filteredLahans.map((l, idx) => [
            formatLahanCode(l, idx),
            l.nama_lahan || '-',
            l.luas_lahan || 0,
            l.kapasitas || 0,
            l.status_lahan || 'aktif',
            l.kecamatan?.nama || '-',
        ]);
        exportToCsv('lahan_petani', headers, rows);
    };

    // Kolom Tabel Siklus Penanaman
    const penanamanColumns: TableColumn<Penanaman>[] = [
        {
            key: 'jenis',
            label: 'Jenis Produk',
            width: '22%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                        {item.nama_jenis}
                    </p>
                    <span className="text-[11px] text-primary">
                        {item.jenis_produk?.kategori_produk?.nama_kategori ||
                            'Pangan'}
                    </span>
                </div>
            ),
        },
        {
            key: 'lahan',
            label: 'Lahan',
            width: '18%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.LAHAN}
                            id={item.lahan?.id}
                            nama={item.lahan?.nama_lahan}
                        >
                            {item.lahan?.nama_lahan || 'Lahan Mandiri'}
                        </EntityLink>
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground tabular-nums">
                        {item.lahan?.luas_lahan || 0} m²
                    </p>
                </div>
            ),
        },
        {
            key: 'stok',
            label: 'Populasi',
            width: '14%',
            render: (item) => (
                <span className="font-semibold text-foreground tabular-nums">
                    {item.stok_kuantitas || `${item.populasi} Kg`}
                </span>
            ),
        },
        {
            key: 'progress',
            label: 'Progres Siklus Tanam',
            width: '20%',
            render: (item) => {
                const progress = Math.min(
                    100,
                    Math.round(item.progress_tanam || 0),
                );
                const tokens = getProgressColorTokens(
                    progress,
                    item.estimasi_panen,
                );

                return (
                    <div className="flex w-full flex-col gap-1 tabular-nums">
                        <div className="flex justify-between text-[11px]">
                            <span className="font-semibold text-foreground">
                                {progress}%
                            </span>
                            <span
                                className={`font-semibold ${tokens.textClass}`}
                            >
                                {item.estimasi_panen || '-'}
                            </span>
                        </div>
                        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="progress-bar-continuous h-full w-full rounded-full transition-all duration-300"
                                style={{
                                    clipPath: `inset(0 calc(100% - ${Math.min(100, Math.max(0, progress))}%) 0 0 round 9999px)`,
                                }}
                            />
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'status',
            label: 'Status',
            width: '14%',
            render: (item) => {
                const isReady =
                    (item.progress_tanam || 0) >= 100 ||
                    item.status_stok === 'Tersedia';
                const tokens = getProgressColorTokens(
                    item.progress_tanam || 0,
                    item.sisa_hari ?? item.status_stok,
                );

                const isApproved = item.status === 'disetujui';
                const isRejected = item.status === 'ditolak';

                return (
                    <div className="flex flex-col items-start gap-1">
                        <span
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold"
                            style={tokens.badgeStyle}
                        >
                            <span
                                className="size-1.5 rounded-full"
                                style={tokens.dotStyle}
                            />
                            {isReady ? 'Tersedia' : 'Menunggu Panen'}
                        </span>
                        <span
                            className={`py-0.2 inline-flex items-center rounded border px-1.5 text-[9px] font-semibold ${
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
                );
            },
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '12%',
            render: (item, index) => (
                <div className="flex items-center justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedPenanamanIdForForm(item.id);
                            setIsLaporanPanenDrawerOpen(true);
                        }}
                        className="rounded-md p-1.5 text-primary transition-colors hover:bg-primary/10"
                        title="Ajukan Laporan Panen"
                    >
                        <ClipboardCheck className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedPenanamanIdForForm(item.id);
                            setIsLaporanTanamDrawerOpen(true);
                        }}
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        title="Ajukan Dokumentasi Tanam"
                    >
                        <CalendarPlus className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedPenanamanIdForForm(item.id);
                            setIsPerubahanDataDrawerOpen(true);
                        }}
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        title="Ajukan Koreksi Data"
                    >
                        <FileEdit className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setEditingPenanaman(item);
                            setIsSiklusTanamDrawerOpen(true);
                        }}
                        style={
                            highlightEdit
                                ? {
                                      animation:
                                          'edit-cascade-wave 450ms cubic-bezier(0.165, 0.84, 0.44, 1) both',
                                      animationDelay: `${Math.min(index * 65, 650)}ms`,
                                  }
                                : undefined
                        }
                        className="rounded-md p-1.5 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground"
                        title="Ubah Data Siklus"
                    >
                        <Edit2 className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeletingPenanaman(item)}
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-status-danger hover:text-status-danger-foreground"
                        title="Hapus"
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </div>
            ),
        },
    ];

    // Kolom Tabel Lahan Pertanian Saya
    const lahanColumns: TableColumn<Lahan>[] = [
        {
            key: 'kode',
            label: 'Kode & Nama Lahan',
            width: '30%',
            render: (item, index) => {
                const code = formatLahanCode(item, index);

                return (
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <QrCode className="size-3.5" />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                                {item.nama_lahan}
                            </p>
                            <span className="font-mono text-[10px] text-muted-foreground">
                                {code}
                            </span>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'luas',
            label: 'Luas Lahan',
            width: '20%',
            render: (item) => (
                <div className="tabular-nums">
                    <span className="font-semibold text-foreground">
                        {Number(item.luas_lahan || 0).toLocaleString('id-ID')}{' '}
                        m²
                    </span>
                    <p className="text-[11px] text-muted-foreground">
                        Kapasitas: {item.kapasitas || 0}
                    </p>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status Lahan',
            width: '18%',
            render: (item) => {
                const status = item.status_lahan || 'aktif';
                const badgeStyle =
                    status === 'aktif'
                        ? 'border-status-success-border bg-status-success text-status-success-foreground'
                        : status === 'belum_verifikasi'
                          ? 'border-status-warning-border bg-status-warning text-status-warning-foreground'
                          : 'border-status-neutral-border bg-status-neutral text-status-neutral-foreground';

                return (
                    <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                    >
                        {status === 'aktif'
                            ? 'Aktif'
                            : status === 'belum_verifikasi'
                              ? 'Belum Verifikasi'
                              : 'Inaktif'}
                    </span>
                );
            },
        },
        {
            key: 'lokasi',
            label: 'Kecamatan & Chapter',
            width: '20%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                        {item.kecamatan?.nama || '-'}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                        Chapter {item.kecamatan?.chapter_pasar?.nama || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'aksi',
            label: 'Aksi',
            align: 'right',
            width: '12%',
            render: (item) => {
                return (
                    <div className="flex items-center justify-end gap-1.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setEditingPenanaman({
                                    id: '',
                                    lahan_id: item.id,
                                    jenis_id: '',
                                    nama_jenis: '',
                                    tanggal_tanam: new Date()
                                        .toISOString()
                                        .split('T')[0],
                                    populasi: 1000,
                                } as Penanaman);
                                setIsSiklusTanamDrawerOpen(true);
                            }}
                            className="h-7 gap-1 px-2 text-[11px]"
                            title="Tanam di Lahan Ini"
                        >
                            <Plus className="size-3" />
                            <span>Tanam</span>
                        </Button>
                        <button
                            type="button"
                            onClick={() => setSelectedLahanDetail(item)}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            title="Lihat Detail Lahan"
                        >
                            <Eye className="size-3.5" />
                        </button>
                    </div>
                );
            },
        },
    ];

    // Kolom Tabel Bibit Pohon
    const bibitColumns: TableColumn<BibitPohon>[] = [
        {
            key: 'jenis',
            label: 'Bibit Pohon',
            width: '22%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                        {item.nama_jenis || 'Bibit Pohon'}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                        {item.jenis_produk?.metode_perbanyakan
                            ? `Metode: ${LABEL_METODE_PERBANYAKAN[item.jenis_produk.metode_perbanyakan]}`
                            : 'Bibit pohon'}
                    </span>
                </div>
            ),
        },
        {
            key: 'lahan',
            label: 'Lahan',
            width: '18%',
            render: (item) => (
                <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                        <EntityLink
                            kind={ENTITY_KIND.LAHAN}
                            id={item.lahan?.id}
                            nama={item.lahan?.nama_lahan}
                        >
                            {item.lahan?.nama_lahan || 'Lahan Mandiri'}
                        </EntityLink>
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                        {item.lahan?.kecamatan?.nama || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'ukuran',
            label: 'Tinggi / Umur',
            width: '18%',
            render: (item) => (
                <div className="min-w-0 tabular-nums">
                    <p className="truncate font-semibold text-foreground">
                        {item.tinggi_bibit_cm ?? 0} cm
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                        {item.umur_bulan ?? 0} Bulan
                    </p>
                </div>
            ),
        },
        {
            key: 'stok',
            label: 'Stok Bibit',
            width: '14%',
            render: (item) => (
                <span className="font-semibold text-foreground tabular-nums">
                    {(item.stok_bibit ?? 0).toLocaleString('id-ID')} Batang
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            width: '14%',
            render: (item) => {
                const badgeStyle =
                    item.status === 'disetujui'
                        ? 'border-status-success-border bg-status-success text-status-success-foreground'
                        : item.status === 'ditolak'
                          ? 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                          : 'border-status-warning-border bg-status-warning text-status-warning-foreground';

                return (
                    <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                    >
                        {labelStatusBibit(item.status)}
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
                <button
                    type="button"
                    onClick={() => {
                        setSelectedBibitIdForForm(item.id);
                        setIsLaporanBibitDrawerOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    title="Ajukan Laporan Bibit"
                >
                    <ClipboardCheck className="size-3.5" />
                    <span>Lapor Bibit</span>
                </button>
            ),
        },
    ];

    // Kolom Tabel Riwayat Pengajuan
    const pengajuanColumns: TableColumn<Pengajuan>[] = [
        {
            key: 'tipe',
            label: 'Jenis Pengajuan',
            width: '28%',
            render: (item) => {
                const formatType = (type?: string) => {
                    switch (type) {
                        case 'laporan_panen':
                            return 'Laporan Realisasi Panen';
                        case 'laporan_tanam':
                            return 'Laporan Dokumentasi Tanam';
                        case 'laporan_bibit':
                            return 'Laporan Bibit Pohon';
                        case 'perubahan_data':
                            return 'Permohonan Koreksi Data';
                        default:
                            return 'Pengajuan Mandiri';
                    }
                };

                return (
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                            {formatType(item.tipe_pengajuan)}
                        </p>
                        <span className="font-mono text-[11px] text-muted-foreground">
                            ID: {item.id.slice(0, 8)}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'waktu',
            label: 'Waktu Pengajuan',
            width: '22%',
            render: (item) => (
                <span className="text-xs text-muted-foreground tabular-nums">
                    {item.created_at || 'Hari ini'}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status Verifikasi',
            width: '24%',
            render: (item) => {
                const isApproved = item.status === 'disetujui';
                const isRejected = item.status === 'ditolak';

                let badgeStyle =
                    'bg-status-warning text-status-warning-foreground border-status-warning-border';
                let label = 'Diajukan (Staged)';

                if (isApproved) {
                    badgeStyle =
                        'bg-status-success text-status-success-foreground border-status-success-border';
                    label = 'Disetujui Admin';
                } else if (isRejected) {
                    badgeStyle =
                        'bg-status-danger text-status-danger-foreground border-status-danger-border';
                    label = 'Ditolak';
                }

                return (
                    <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                    >
                        {label}
                    </span>
                );
            },
        },
        {
            key: 'verifikator',
            label: 'Peninjau',
            width: '16%',
            render: (item) => {
                const verifikator =
                    item.disetujui_oleh_user?.nama ||
                    (typeof item.disetujuiOleh === 'object' &&
                    item.disetujuiOleh
                        ? (item.disetujuiOleh as User).nama
                        : null);

                return (
                    <span className="truncate text-xs text-muted-foreground">
                        {verifikator ||
                            (item.status === 'diajukan'
                                ? 'Menunggu review'
                                : '-')}
                    </span>
                );
            },
        },
        {
            key: 'detail',
            label: 'Rincian',
            align: 'right',
            width: '10%',
            render: (item) => (
                <button
                    type="button"
                    onClick={() => setSelectedPengajuan(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                    <Eye className="size-3.5" />
                    <span>Lihat</span>
                </button>
            ),
        },
    ];

    return (
        <DashboardLayout
            notifications={notifications}
            master={{
                lahans: myLahans,
                jenisProduks,
                kategoriProduks,
                penanamans: penanamanList,
                bibitPohons,
            }}
        >
            <Head title={`Dashboard Petani - ${farmerName} | ETAPE BMS`} />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header Terintegrasi dengan Attention to Detail */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-3xl">
                                Selamat Datang, {farmerName}
                            </h1>
                            <span className="inline-flex items-center gap-1 rounded-md border border-status-success-border bg-status-success px-2 py-0.5 text-[10px] font-bold text-status-success-foreground">
                                <span className="size-1.5 rounded-full bg-current" />
                                Petani Mitra Aktif
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {kelompokTani && (
                                <span className="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                                    Poktan {kelompokTani}
                                </span>
                            )}
                            {chapterName && (
                                <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/60 px-2 py-0.5 font-medium text-muted-foreground">
                                    <MapPin className="size-3 text-primary" />
                                    Chapter {chapterName}
                                </span>
                            )}
                            <span className="hidden sm:inline">•</span>
                            <p className="line-clamp-1">
                                Kelola siklus tanam di lahan Anda dan laporkan
                                hasil panen berkala.
                            </p>
                        </div>
                    </div>

                    {/* Action Toolbar Header */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {/* Tombol Primer: Catat Siklus Tanam */}
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                                setEditingPenanaman(null);
                                setIsSiklusTanamDrawerOpen(true);
                            }}
                            className="h-8 gap-1.5 text-xs font-semibold shadow-botanical-sm"
                        >
                            <Plus className="size-3.5" />
                            <span>Catat Siklus Tanam</span>
                        </Button>

                        {/* Menu Dropdown Ajukan Laporan Cepat */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 gap-1.5 text-xs font-medium"
                                >
                                    <ClipboardCheck className="size-3.5" />
                                    <span>Ajukan Laporan</span>
                                    <ChevronDown className="size-3 opacity-60" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-52 text-xs"
                            >
                                <DropdownMenuItem
                                    onClick={() => {
                                        setSelectedPenanamanIdForForm('');
                                        setIsLaporanPanenDrawerOpen(true);
                                    }}
                                    className="cursor-pointer gap-2 text-xs"
                                >
                                    <ClipboardCheck className="size-3.5 text-primary" />
                                    <span>Laporan Hasil Panen</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => {
                                        setSelectedPenanamanIdForForm('');
                                        setIsLaporanTanamDrawerOpen(true);
                                    }}
                                    className="cursor-pointer gap-2 text-xs"
                                >
                                    <CalendarPlus className="size-3.5 text-primary" />
                                    <span>Laporan Dokumentasi Tanam</span>
                                </DropdownMenuItem>
                                {bibitPohons.length > 0 && (
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setSelectedBibitIdForForm('');
                                            setIsLaporanBibitDrawerOpen(true);
                                        }}
                                        className="cursor-pointer gap-2 text-xs"
                                    >
                                        <TreeDeciduous className="size-3.5 text-primary" />
                                        <span>Laporan Bibit Pohon</span>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                    onClick={() =>
                                        setIsPerubahanDataDrawerOpen(true)
                                    }
                                    className="cursor-pointer gap-2 text-xs"
                                >
                                    <FileEdit className="size-3.5 text-primary" />
                                    <span>Permohonan Koreksi Data</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Tautan SIGAOKMAS */}
                        <Button
                            asChild
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            <a
                                href="/sigaokmas"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <ExternalLink className="size-3.5" />
                                <span className="hidden md:inline">
                                    SIGAOKMAS
                                </span>
                            </a>
                        </Button>
                    </div>
                </div>

                <FocusTargetNotice urlId={urlLahanId} sumber={myLahans} />
                <FocusTargetNotice
                    urlId={urlPengajuanId}
                    sumber={pengajuanList}
                />

                {/* 2. Ringkasan Metrik Simetris 4 Kolom (Bebas 403, Navigasi Tab Internal) */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Siklus Tanam Aktif"
                        value={totalSiklusAktif}
                        unit="Siklus"
                        icon={Sprout}
                        onClick={() => {
                            gantiMainTab('siklus');
                            setActivePenanamanTab('Semua');
                        }}
                    />

                    <StatCard
                        title="Siap Panen"
                        value={siapPanenCount}
                        unit="Jenis Produk"
                        icon={CheckCircle2}
                        onClick={() => {
                            gantiMainTab('siklus');
                            setActivePenanamanTab('Tersedia');
                        }}
                    />

                    <StatCard
                        title="Lahan Pertanian"
                        value={myLahans.length}
                        unit={`Petak (${totalLuasLahan.toLocaleString('id-ID')} m²)`}
                        icon={Layers}
                        onClick={() => {
                            gantiMainTab('lahan');
                        }}
                    />

                    <StatCard
                        title="Pengajuan Pending"
                        value={pendingPengajuanCount}
                        unit="Pengajuan"
                        icon={Clock}
                        onClick={() => {
                            gantiMainTab('pengajuan');
                            setActivePengajuanTab('Diajukan');
                        }}
                    />
                </div>

                {/* 3. Mini Radar & Pipeline Panen Petani (Attention to Detail) */}
                {(readyStockItems.length > 0 ||
                    upcomingHarvestItems.length > 0) && (
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                        {/* 3.1 Siap Panen Hari Ini */}
                        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm">
                            <div className="flex items-center justify-between border-b border-border/60 pb-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex size-7 items-center justify-center rounded-lg bg-status-success/15 text-status-success-foreground">
                                        <CheckCircle2 className="size-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-bold tracking-tight text-foreground">
                                            Siap Panen Hari Ini
                                        </h3>
                                    </div>
                                </div>
                                <span className="rounded-full bg-status-success/10 px-2 py-0.5 text-[10px] font-bold text-status-success-foreground tabular-nums">
                                    {readyStockItems.length} Jenis Produk
                                </span>
                            </div>

                            <div className="mt-3 flex flex-col divide-y divide-border/50">
                                {readyStockItems.slice(0, 3).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-bold text-foreground">
                                                {item.nama_jenis}
                                            </p>
                                            <p className="truncate text-[11px] text-muted-foreground">
                                                <EntityLink
                                                    kind={ENTITY_KIND.LAHAN}
                                                    id={item.lahan?.id}
                                                    nama={
                                                        item.lahan?.nama_lahan
                                                    }
                                                >
                                                    {item.lahan?.nama_lahan}
                                                </EntityLink>{' '}
                                                •{' '}
                                                {item.stok_kuantitas ||
                                                    `${item.populasi} Kg`}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setSelectedPenanamanIdForForm(
                                                    item.id,
                                                );
                                                setIsLaporanPanenDrawerOpen(
                                                    true,
                                                );
                                            }}
                                            className="h-7 shrink-0 gap-1 text-[11px] text-primary hover:bg-primary/10"
                                        >
                                            <ClipboardCheck className="size-3" />
                                            <span>Lapor Panen</span>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3.2 Radar Jadwal Panen Mendatang (Horizon 14 Hari) */}
                        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm">
                            <div className="flex items-center justify-between border-b border-border/60 pb-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Calendar className="size-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-bold tracking-tight text-foreground">
                                            Radar Panen (Horizon 14 Hari)
                                        </h3>
                                        <p className="text-[11px] text-muted-foreground">
                                            Perkiraan panen terdekat di lahan
                                            Anda
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary tabular-nums">
                                    {upcomingHarvestItems.length} Jadwal
                                </span>
                            </div>

                            <div className="mt-3 flex flex-col divide-y divide-border/50">
                                {upcomingHarvestItems.length > 0 ? (
                                    upcomingHarvestItems
                                        .slice(0, 3)
                                        .map((item) => {
                                            const sisa = item.sisa_hari ?? 0;
                                            const tokens =
                                                getHorizonColorTokens(sisa);

                                            return (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-bold text-foreground">
                                                            {item.nama_jenis}
                                                        </p>
                                                        <p className="truncate text-[11px] text-muted-foreground">
                                                            <EntityLink
                                                                kind={
                                                                    ENTITY_KIND.LAHAN
                                                                }
                                                                id={
                                                                    item.lahan
                                                                        ?.id
                                                                }
                                                                nama={
                                                                    item.lahan
                                                                        ?.nama_lahan
                                                                }
                                                            >
                                                                {
                                                                    item.lahan
                                                                        ?.nama_lahan
                                                                }
                                                            </EntityLink>{' '}
                                                            •{' '}
                                                            {item.stok_kuantitas ||
                                                                `${item.populasi} Kg`}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold tabular-nums ${tokens.badgeStyle}`}
                                                        >
                                                            {sisa <= 0
                                                                ? 'Hari Ini'
                                                                : `H-${sisa}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                ) : (
                                    <div className="flex h-20 items-center justify-center text-xs text-muted-foreground">
                                        Tidak ada jadwal panen mendesak dalam 14
                                        hari ke depan.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. Sistem Tab Terpadu & Navigasi Segmented */}
                <div className="flex flex-col gap-4">
                    {/* Tab Navigation Controls */}
                    <div className="flex flex-col justify-between gap-3 border-b border-border/80 pb-3 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                            <button
                                type="button"
                                onClick={() => gantiMainTab('siklus')}
                                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    activeMainTab === 'siklus'
                                        ? 'border border-primary/20 bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <Sprout className="size-3.5" />
                                <span>Siklus Tanam & Bibit</span>
                                <span className="py-0.2 ml-1 rounded-full bg-primary/15 px-1.5 text-[10px] font-bold tabular-nums">
                                    {totalSiklusAktif + bibitPohons.length}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => gantiMainTab('lahan')}
                                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    activeMainTab === 'lahan'
                                        ? 'border border-primary/20 bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <Layers className="size-3.5" />
                                <span>Lahan Pertanian Saya</span>
                                <span className="py-0.2 ml-1 rounded-full bg-muted px-1.5 text-[10px] font-bold tabular-nums">
                                    {myLahans.length}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => gantiMainTab('pengajuan')}
                                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    activeMainTab === 'pengajuan'
                                        ? 'border border-primary/20 bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <Clock className="size-3.5" />
                                <span>Riwayat Pengajuan</span>
                                <span className="py-0.2 ml-1 rounded-full bg-muted px-1.5 text-[10px] font-bold tabular-nums">
                                    {pengajuanList.length}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* 4.1 KONTEN TAB 1: SIKLUS TANAM & BIBIT POHON */}
                    {activeMainTab === 'siklus' && (
                        <div className="flex flex-col gap-6">
                            {/* Desktop: Tabel Siklus Tanam */}
                            <div className="hidden flex-col gap-2 md:flex">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Siklus Tanam di Lahan Saya
                                    </h2>
                                </div>

                                <DataTable
                                    columns={penanamanColumns}
                                    data={filteredPenanaman}
                                    filterTabs={[
                                        'Semua',
                                        'Tersedia',
                                        'Menunggu Panen',
                                    ]}
                                    activeTab={activePenanamanTab}
                                    onTabChange={setActivePenanamanTab}
                                    searchValue={penanamanSearchQuery}
                                    onSearchChange={setPenanamanSearchQuery}
                                    searchPlaceholder="Cari jenis produk atau lahan..."
                                    itemsPerPage={6}
                                    emptyMessage="Belum ada catatan siklus tanam aktif."
                                    actionsHeader={
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleExportPenanaman}
                                            className="h-8 gap-1.5 text-xs"
                                        >
                                            <Download className="size-3.5" />
                                            <span>Ekspor CSV</span>
                                        </Button>
                                    }
                                />
                            </div>

                            {/* Mobile: Card Stack Siklus Tanam (< 768px Touch-Friendly) */}
                            <div className="flex flex-col gap-3 md:hidden">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Siklus Tanam ({filteredPenanaman.length}
                                        )
                                    </h2>
                                </div>

                                {/* Filter Tabs Mobile */}
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                    {[
                                        'Semua',
                                        'Tersedia',
                                        'Menunggu Panen',
                                    ].map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() =>
                                                setActivePenanamanTab(tab)
                                            }
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                                activePenanamanTab === tab
                                                    ? 'bg-primary font-bold text-primary-foreground'
                                                    : 'border border-border/80 bg-card text-muted-foreground'
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                {filteredPenanaman.length > 0 ? (
                                    <div className="flex flex-col gap-2.5">
                                        {filteredPenanaman.map((item, idx) => (
                                            <SiklusTanamCard
                                                key={item.id}
                                                item={item}
                                                index={idx}
                                                isPetani={true}
                                                highlightEdit={highlightEdit}
                                                onViewDetail={(p) =>
                                                    setSelectedSiklusDetail(p)
                                                }
                                                onEdit={(p) => {
                                                    setEditingPenanaman(p);
                                                    setIsSiklusTanamDrawerOpen(
                                                        true,
                                                    );
                                                }}
                                                onDelete={(p) =>
                                                    setDeletingPenanaman(p)
                                                }
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-muted-foreground">
                                        Belum ada catatan siklus tanam.
                                    </div>
                                )}
                            </div>

                            {/* Sub-Section: Bibit Pohon di Lahan Saya */}
                            {bibitPohons.length > 0 && (
                                <div className="flex flex-col gap-3 pt-2">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-bold text-muted-foreground">
                                            Bibit Pohon di Lahan Saya (
                                            {bibitPohons.length})
                                        </h2>
                                    </div>

                                    {/* Desktop Table Bibit */}
                                    <div className="hidden flex-col gap-2 md:flex">
                                        <DataTable
                                            columns={bibitColumns}
                                            data={filteredBibit}
                                            filterTabs={[
                                                'Semua',
                                                'Disetujui',
                                                'Diajukan',
                                                'Ditolak',
                                            ]}
                                            activeTab={activeBibitTab}
                                            onTabChange={setActiveBibitTab}
                                            searchValue={bibitSearchQuery}
                                            onSearchChange={setBibitSearchQuery}
                                            searchPlaceholder="Cari nama bibit pohon atau lahan..."
                                            itemsPerPage={6}
                                            emptyMessage="Belum ada catatan bibit pohon."
                                        />
                                    </div>

                                    {/* Mobile Cards Bibit */}
                                    <div className="flex flex-col gap-2.5 md:hidden">
                                        {filteredBibit.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-col justify-between gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-sm font-bold text-foreground">
                                                            {item.nama_jenis}
                                                        </h3>
                                                        <p className="text-[11px] text-muted-foreground">
                                                            <EntityLink
                                                                kind={
                                                                    ENTITY_KIND.LAHAN
                                                                }
                                                                id={
                                                                    item.lahan
                                                                        ?.id
                                                                }
                                                                nama={
                                                                    item.lahan
                                                                        ?.nama_lahan
                                                                }
                                                            >
                                                                {
                                                                    item.lahan
                                                                        ?.nama_lahan
                                                                }
                                                            </EntityLink>
                                                        </p>
                                                    </div>
                                                    <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary tabular-nums">
                                                        {item.tinggi_bibit_cm ??
                                                            0}{' '}
                                                        cm
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between border-t border-border/60 pt-1 text-xs">
                                                    <span className="text-muted-foreground tabular-nums">
                                                        Stok:{' '}
                                                        {(
                                                            item.stok_bibit ?? 0
                                                        ).toLocaleString(
                                                            'id-ID',
                                                        )}{' '}
                                                        Batang
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedBibitIdForForm(
                                                                item.id,
                                                            );
                                                            setIsLaporanBibitDrawerOpen(
                                                                true,
                                                            );
                                                        }}
                                                        className="inline-flex min-h-[36px] items-center gap-1 font-bold text-primary"
                                                    >
                                                        <ClipboardCheck className="size-3.5" />
                                                        <span>Lapor Bibit</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 4.2 KONTEN TAB 2: LAHAN PERTANIAN SAYA (Menutup Celah Data Backend) */}
                    {activeMainTab === 'lahan' && (
                        <div className="flex flex-col gap-6">
                            {/* Desktop: Tabel Lahan */}
                            <div className="hidden flex-col gap-2 md:flex">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Petak Lahan Terdaftar Milik Anda
                                    </h2>
                                </div>

                                <DataTable
                                    columns={lahanColumns}
                                    data={filteredLahans}
                                    filterTabs={[
                                        'Semua',
                                        'Aktif',
                                        'Belum Verifikasi',
                                        'Inaktif',
                                    ]}
                                    activeTab={activeLahanTab}
                                    onTabChange={setActiveLahanTab}
                                    searchValue={lahanSearchQuery}
                                    onSearchChange={setLahanSearchQuery}
                                    searchPlaceholder="Cari nama lahan atau kecamatan..."
                                    itemsPerPage={6}
                                    emptyMessage="Belum ada data petak lahan terdaftar."
                                    actionsHeader={
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleExportLahan}
                                            className="h-8 gap-1.5 text-xs"
                                        >
                                            <Download className="size-3.5" />
                                            <span>Ekspor CSV</span>
                                        </Button>
                                    }
                                />
                            </div>

                            {/* Mobile: Card Stack Lahan (< 768px Touch-Friendly) */}
                            <div className="flex flex-col gap-3 md:hidden">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Petak Lahan ({filteredLahans.length})
                                    </h2>
                                </div>

                                {/* Filter Tabs Mobile */}
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                    {[
                                        'Semua',
                                        'Aktif',
                                        'Belum Verifikasi',
                                        'Inaktif',
                                    ].map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() =>
                                                setActiveLahanTab(tab)
                                            }
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                                activeLahanTab === tab
                                                    ? 'bg-primary font-bold text-primary-foreground'
                                                    : 'border border-border/80 bg-card text-muted-foreground'
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                {filteredLahans.length > 0 ? (
                                    <div className="flex flex-col gap-2.5">
                                        {filteredLahans.map((lahan, idx) => {
                                            const code = formatLahanCode(
                                                lahan,
                                                idx,
                                            );

                                            return (
                                                <LahanCard
                                                    key={lahan.id}
                                                    lahan={lahan}
                                                    code={code}
                                                    index={idx}
                                                    canManageLahan={false}
                                                    highlightEdit={false}
                                                    onViewDetail={(detail) =>
                                                        setSelectedLahanDetail(
                                                            detail,
                                                        )
                                                    }
                                                    onEdit={() => {}}
                                                    onDelete={() => {}}
                                                />
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-muted-foreground">
                                        Belum ada data petak lahan yang
                                        terdaftar.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 4.3 KONTEN TAB 3: RIWAYAT PENGAJUAN & STAGING */}
                    {activeMainTab === 'pengajuan' && (
                        <div className="flex flex-col gap-6">
                            {/* Desktop: Tabel Riwayat Pengajuan */}
                            <div className="hidden flex-col gap-2 md:flex">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Riwayat Pengajuan Laporan & Status
                                        Staging
                                    </h2>
                                </div>

                                <DataTable
                                    columns={pengajuanColumns}
                                    data={filteredPengajuan}
                                    filterTabs={[
                                        'Semua',
                                        'Diajukan',
                                        'Disetujui',
                                        'Ditolak',
                                    ]}
                                    activeTab={activePengajuanTab}
                                    onTabChange={setActivePengajuanTab}
                                    itemsPerPage={6}
                                    emptyMessage="Belum ada riwayat pengajuan yang diajukan."
                                />
                            </div>

                            {/* Mobile: Card Stack Riwayat Pengajuan (< 768px Touch-Friendly) */}
                            <div className="flex flex-col gap-3 md:hidden">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-muted-foreground">
                                        Riwayat Pengajuan (
                                        {filteredPengajuan.length})
                                    </h2>
                                </div>

                                {/* Filter Tabs Mobile */}
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                    {[
                                        'Semua',
                                        'Diajukan',
                                        'Disetujui',
                                        'Ditolak',
                                    ].map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() =>
                                                setActivePengajuanTab(tab)
                                            }
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                                activePengajuanTab === tab
                                                    ? 'bg-primary font-bold text-primary-foreground'
                                                    : 'border border-border/80 bg-card text-muted-foreground'
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                {filteredPengajuan.length > 0 ? (
                                    <div className="flex flex-col gap-2.5">
                                        {filteredPengajuan.map((item) => {
                                            const isApproved =
                                                item.status === 'disetujui';
                                            const isRejected =
                                                item.status === 'ditolak';

                                            let badgeStyle =
                                                'bg-status-warning text-status-warning-foreground border-status-warning-border';
                                            let label = 'Diajukan (Staged)';

                                            if (isApproved) {
                                                badgeStyle =
                                                    'bg-status-success text-status-success-foreground border-status-success-border';
                                                label = 'Disetujui';
                                            } else if (isRejected) {
                                                badgeStyle =
                                                    'bg-status-danger text-status-danger-foreground border-status-danger-border';
                                                label = 'Ditolak';
                                            }

                                            return (
                                                <div
                                                    key={item.id}
                                                    className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-bold text-foreground">
                                                                {item.tipe_pengajuan ===
                                                                'laporan_panen'
                                                                    ? 'Laporan Realisasi Panen'
                                                                    : item.tipe_pengajuan ===
                                                                        'laporan_tanam'
                                                                      ? 'Laporan Dokumentasi Tanam'
                                                                      : item.tipe_pengajuan ===
                                                                          'laporan_bibit'
                                                                        ? 'Laporan Bibit Pohon'
                                                                        : 'Permohonan Koreksi Data'}
                                                            </h3>
                                                            <span className="font-mono text-[10px] text-muted-foreground">
                                                                ID:{' '}
                                                                {item.id.slice(
                                                                    0,
                                                                    8,
                                                                )}
                                                            </span>
                                                        </div>
                                                        <span
                                                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                                                        >
                                                            {label}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between border-t border-border/60 pt-1 text-xs">
                                                        <span className="text-muted-foreground tabular-nums">
                                                            {item.created_at ||
                                                                'Hari ini'}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedPengajuan(
                                                                    item,
                                                                )
                                                            }
                                                            className="inline-flex min-h-[36px] items-center gap-1 font-bold text-primary"
                                                        >
                                                            <Eye className="size-3.5" />
                                                            <span>
                                                                Lihat Detail
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-muted-foreground">
                                        Belum ada riwayat pengajuan.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Hapus */}
            <DeleteConfirmationModal
                isOpen={Boolean(deletingPenanaman)}
                onClose={() => setDeletingPenanaman(null)}
                onConfirm={async () => {
                    if (deletingPenanaman) {
                        router.delete(destroy.url(deletingPenanaman.id), {
                            preserveScroll: true,
                            onSuccess: () => setDeletingPenanaman(null),
                        });
                    }
                }}
                itemName={deletingPenanaman?.nama_jenis}
                itemType="catatan siklus tanam"
            />

            {/* Drawer Form Catat / Ubah Siklus Tanam */}
            <SiklusTanamDrawer
                isOpen={isSiklusTanamDrawerOpen}
                onClose={() => {
                    setIsSiklusTanamDrawerOpen(false);
                    setEditingPenanaman(null);
                }}
                produk={editingPenanaman}
                jenisProduks={jenisProduks}
                lahans={myLahans}
            />

            {/* Drawer Laporan Panen */}
            <LaporanPanenDrawer
                isOpen={isLaporanPanenDrawerOpen}
                onClose={() => setIsLaporanPanenDrawerOpen(false)}
                penanamans={penanamanList}
                lahans={myLahans}
                selectedPenanamanId={selectedPenanamanIdForForm}
            />

            {/* Drawer Laporan Tanam */}
            <LaporanTanamDrawer
                isOpen={isLaporanTanamDrawerOpen}
                onClose={() => setIsLaporanTanamDrawerOpen(false)}
                penanamans={penanamanList}
                lahans={myLahans}
                selectedPenanamanId={selectedPenanamanIdForForm}
            />

            {/* Drawer Laporan Bibit */}
            <LaporanBibitDrawer
                isOpen={isLaporanBibitDrawerOpen}
                onClose={() => setIsLaporanBibitDrawerOpen(false)}
                bibitPohons={bibitPohons}
                lahans={myLahans}
                selectedBibitId={selectedBibitIdForForm}
            />

            {/* Drawer Perubahan Data */}
            <PerubahanDataDrawer
                isOpen={isPerubahanDataDrawerOpen}
                onClose={() => setIsPerubahanDataDrawerOpen(false)}
                penanamans={penanamanList}
                jenisProduks={jenisProduks}
            />

            {/* Drawer Detail Pengajuan */}
            <PengajuanDetailDrawer
                isOpen={Boolean(selectedPengajuan)}
                onClose={() => setSelectedPengajuan(null)}
                pengajuan={selectedPengajuan}
            />

            {/* Drawer Detail Lahan */}
            <LahanDetailDrawer
                detailLahan={selectedLahanDetail}
                canManageLahan={false}
                onClose={() => setSelectedLahanDetail(null)}
                onEdit={() => {}}
                onDelete={() => {}}
            />

            {/* Drawer Detail Siklus Tanam */}
            <SiklusTanamDetailDrawer
                detailProduk={selectedSiklusDetail}
                isPetani={true}
                onClose={() => setSelectedSiklusDetail(null)}
                onEdit={(p) => {
                    setSelectedSiklusDetail(null);
                    setEditingPenanaman(p as Penanaman);
                    setIsSiklusTanamDrawerOpen(true);
                }}
                onDelete={(p) => {
                    setSelectedSiklusDetail(null);
                    setDeletingPenanaman(p as Penanaman);
                }}
            />
        </DashboardLayout>
    );
}
