import { Head, usePage } from '@inertiajs/react';
import { Clock, Layers, Sprout, Users } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { PetaniDrawer } from '@/components/dashboard/forms/petani-drawer';
import { MonitoringJenisTable } from '@/components/dashboard/monitoring-jenis-table';
import { StatCard } from '@/components/dashboard/stat-card';
import { SupplyIntelligencePanel } from '@/components/dashboard/supply-intelligence-panel';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import type {
    ChapterPasar,
    DashboardStats,
    JenisProduk,
    KategoriProduk,
    Kecamatan,
    Lahan,
    NotificationItem,
    Produk,
    ReadyStockItem,
    SupplyComposition,
    UpcomingHarvest,
    User,
} from '@/types/dashboard';

interface AdminChapterDashboardProps {
    stats?: DashboardStats;
    products?: Produk[];
    readyStockItems?: ReadyStockItem[];
    upcomingHarvests?: UpcomingHarvest[];
    supplyComposition?: SupplyComposition[];
    notifications?: NotificationItem[];
    master?: {
        chapter?: ChapterPasar | null;
        chapters?: ChapterPasar[];
        kecamatans?: Kecamatan[];
        lahans?: Lahan[];
        jenisProduks?: JenisProduk[];
        kategoriProduks?: KategoriProduk[];
        petanis?: User[];
    };
}

export default function AdminChapterDashboard({
    stats: propStats,
    products = [],
    readyStockItems = [],
    upcomingHarvests = [],
    supplyComposition = [],
    notifications: propNotifications,
    master: propMaster,
}: AdminChapterDashboardProps) {
    const page = usePage();
    const authUser = page.props.auth.user as User | undefined;
    const sharedMaster = page.props.master ?? {};
    const sharedNotifications = page.props.notifications ?? [];

    const chapterPasarId = authUser?.chapter_pasar_id;

    const allChapters: ChapterPasar[] =
        propMaster?.chapters || sharedMaster.chapters || [];
    const currentChapter: ChapterPasar | null =
        propMaster?.chapter ||
        allChapters.find((c) => c.id === chapterPasarId) ||
        null;
    const allKecamatans: Kecamatan[] =
        propMaster?.kecamatans || sharedMaster.kecamatans || [];
    const chapterKecamatans = chapterPasarId
        ? allKecamatans.filter((k) => k.chapter_pasar_id === chapterPasarId)
        : allKecamatans;
    const chapterKecamatanIds = useMemo(
        () => new Set(chapterKecamatans.map((k) => k.id)),
        [chapterKecamatans],
    );

    const allPetanis: User[] =
        propMaster?.petanis || sharedMaster.petanis || [];
    const chapterPetanis = chapterPasarId
        ? allPetanis.filter((p) => p.chapter_pasar_id === chapterPasarId)
        : allPetanis;

    const allLahans: Lahan[] = propMaster?.lahans || sharedMaster.lahans || [];
    const chapterLahans = chapterPasarId
        ? allLahans.filter(
              (l) =>
                  (l.kecamatan_id && chapterKecamatanIds.has(l.kecamatan_id)) ||
                  l.user?.chapter_pasar_id === chapterPasarId,
          )
        : allLahans;

    const jenisProduks: JenisProduk[] =
        propMaster?.jenisProduks || sharedMaster.jenisProduks || [];
    const kategoriProduks: KategoriProduk[] =
        propMaster?.kategoriProduks || sharedMaster.kategoriProduks || [];
    const notifications = propNotifications || sharedNotifications;

    const calculatedLuasLahan = useMemo(() => {
        const sum = chapterLahans.reduce((acc, l) => {
            const luas = parseFloat(String(l.luas_lahan)) || 0;

            return acc + luas;
        }, 0);

        return Math.round(sum * 10) / 10;
    }, [chapterLahans]);

    const totalPetaniCount =
        propStats?.total_petani_aktif ?? chapterPetanis?.length ?? 0;
    const totalLahanCount =
        propStats?.total_lahan ?? chapterLahans?.length ?? 0;
    const totalLuasArea =
        propStats?.total_luas_lahan ??
        (calculatedLuasLahan > 0 ? calculatedLuasLahan : 0);
    const pendingVerifikasiCount =
        propStats?.total_pengajuan_pending ??
        notifications.filter((n) => n.is_unread).length;

    const chapterTitle =
        currentChapter?.nama ||
        propStats?.chapter_nama ||
        authUser?.chapter_pasar?.nama ||
        'Chapter Pasar';

    // Aksi deeplink URL untuk tambah petani
    const urlParams = useMemo(() => {
        try {
            return new URL(page.url, 'http://localhost').searchParams;
        } catch {
            return new URLSearchParams();
        }
    }, [page.url]);

    const urlAction = urlParams.get('action');
    const [isPetaniDrawerOpen, setIsPetaniDrawerOpen] = useState(false);
    const [prevUrlAction, setPrevUrlAction] = useState<string | null>(
        urlAction,
    );

    if (urlAction !== prevUrlAction) {
        setPrevUrlAction(urlAction);

        if (urlAction === 'tambah-petani' || urlAction === 'petani') {
            setIsPetaniDrawerOpen(true);
        }
    }

    const masterProps = {
        chapters: allChapters,
        kecamatans: chapterKecamatans,
        lahans: chapterLahans,
        jenisProduks,
        kategoriProduks,
        petanis: chapterPetanis,
    };

    return (
        <DashboardLayout notifications={notifications} master={masterProps}>
            <Head title={`Dashboard Chapter ${chapterTitle} - ETAPE BMS`} />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col gap-0.5 sm:gap-1">
                    <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-3xl">
                        Ringkasan Chapter {chapterTitle}
                    </h1>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                        Pengelolaan petani mitra, lahan, dan siklus tanam di
                        chapter ini.
                    </p>
                </div>

                {/* 2. Ringkasan Metrik Chapter (4 Kartu Simetris) */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Petani Mitra"
                        value={totalPetaniCount}
                        unit="Petani"
                        icon={Users}
                        href="/dashboard/petani"
                    />

                    <StatCard
                        title="Lahan"
                        value={totalLahanCount}
                        unit="Lahan"
                        icon={Layers}
                        href="/dashboard/lahan"
                    />

                    <StatCard
                        title="Total Luasan"
                        value={Number(totalLuasArea).toLocaleString('id-ID')}
                        unit="m²"
                        icon={Sprout}
                        href="/dashboard/lahan"
                    />

                    <StatCard
                        title="Verifikasi Laporan"
                        value={pendingVerifikasiCount}
                        unit="Pengajuan"
                        icon={Clock}
                        href="/dashboard/pelaporan"
                    />
                </div>

                {/* 3. Panel Intelijen Pasokan & Pipeline Panen Chapter */}
                <SupplyIntelligencePanel
                    readyStockItems={readyStockItems}
                    supplyComposition={supplyComposition}
                    upcomingHarvests={upcomingHarvests}
                    pendingCount={pendingVerifikasiCount}
                />

                {/* 4. Monitoring Jenis Produk Chapter */}
                <MonitoringJenisTable
                    products={products}
                    master={masterProps}
                    chapterPasarId={chapterPasarId}
                    title={`Monitoring Jenis Produk Chapter ${chapterTitle}`}
                    exportFilename={`admin_chapter_${chapterTitle.toLowerCase().replace(/\s+/g, '_')}_stok`}
                />
            </div>

            {/* Drawer Registrasi Petani Baru */}
            <PetaniDrawer
                isOpen={isPetaniDrawerOpen}
                onClose={() => setIsPetaniDrawerOpen(false)}
                chapters={allChapters}
            />
        </DashboardLayout>
    );
}
