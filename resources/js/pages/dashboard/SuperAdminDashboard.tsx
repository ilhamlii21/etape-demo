import { Head } from '@inertiajs/react';
import { Clock, Map, Store, Users } from 'lucide-react';
import React from 'react';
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

interface SuperAdminDashboardProps {
    stats: DashboardStats;
    products: Produk[];
    readyStockItems?: ReadyStockItem[];
    upcomingHarvests?: UpcomingHarvest[];
    supplyComposition?: SupplyComposition[];
    notifications: NotificationItem[];
    master: {
        chapters: ChapterPasar[];
        kecamatans: Kecamatan[];
        lahans: Lahan[];
        jenisProduks: JenisProduk[];
        kategoriProduks: KategoriProduk[];
        petanis: User[];
        admins: User[];
    };
}

export default function SuperAdminDashboard({
    stats,
    products,
    readyStockItems = [],
    upcomingHarvests = [],
    supplyComposition = [],
    notifications,
    master,
}: SuperAdminDashboardProps) {
    const pendingCount =
        stats.total_pengajuan_pending ??
        notifications.filter((n) => n.is_unread).length;

    return (
        <DashboardLayout notifications={notifications} master={master}>
            <Head title="Ringkasan Super Admin - ETAPE BMS" />

            <div className="flex flex-col gap-6 pb-12">
                {/* 1. Page Header */}
                <div className="flex flex-col gap-0.5 sm:gap-1">
                    <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-3xl">
                        Ringkasan
                    </h1>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                        Ringkasan pasokan dan aktivitas pertanian di Kabupaten
                        Banyumas.
                    </p>
                </div>

                {/* 2. Ringkasan Metrik Infrastruktur & Operasional (4 Kartu Simetris) */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Chapter Pasar"
                        value={
                            stats.total_chapter ?? master?.chapters?.length ?? 0
                        }
                        unit="Chapter"
                        icon={Store}
                        href="/dashboard/chapter-pasar"
                    />

                    <StatCard
                        title="Kecamatan Binaan"
                        value={
                            stats.total_kecamatan ??
                            master?.kecamatans?.length ??
                            0
                        }
                        unit="Kecamatan"
                        icon={Map}
                        href="/dashboard/kecamatan"
                    />

                    <StatCard
                        title="Petani Mitra"
                        value={stats.total_petani_aktif}
                        unit="Petani"
                        icon={Users}
                        href="/dashboard/petani"
                    />

                    <StatCard
                        title="Pengajuan Pending"
                        value={pendingCount}
                        unit="Pengajuan"
                        icon={Clock}
                        href="/dashboard/pelaporan"
                    />
                </div>

                {/* 3. Panel Intelijen Pasokan & Pipeline Panen */}
                <SupplyIntelligencePanel
                    readyStockItems={readyStockItems}
                    supplyComposition={supplyComposition}
                    upcomingHarvests={upcomingHarvests}
                    pendingCount={pendingCount}
                />

                {/* 4. Tabel Monitoring Jenis Produk Utama */}
                <MonitoringJenisTable
                    products={products}
                    master={master}
                    exportFilename="overview_stok"
                />
            </div>
        </DashboardLayout>
    );
}
