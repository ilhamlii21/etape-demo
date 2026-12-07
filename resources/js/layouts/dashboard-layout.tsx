import { usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { CommandPalette } from '@/components/dashboard/command-palette';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { AdminDrawer } from '@/components/dashboard/forms/admin-drawer';
import { ChapterPasarDrawer } from '@/components/dashboard/forms/chapter-pasar-drawer';
import { JenisProdukDrawer } from '@/components/dashboard/forms/jenis-produk-drawer';
import { KecamatanDrawer } from '@/components/dashboard/forms/kecamatan-drawer';
import { LahanDrawer } from '@/components/dashboard/forms/lahan-drawer';
import { LaporanBibitDrawer } from '@/components/dashboard/forms/laporan-bibit-drawer';
import { LaporanPanenDrawer } from '@/components/dashboard/forms/laporan-panen-drawer';
import { LaporanTanamDrawer } from '@/components/dashboard/forms/laporan-tanam-drawer';
import { PerubahanDataDrawer } from '@/components/dashboard/forms/perubahan-data-drawer';
import { PetaniDrawer } from '@/components/dashboard/forms/petani-drawer';
import { ProdukKatalogDrawer } from '@/components/dashboard/forms/produk-katalog-drawer';
import { SiklusTanamDrawer } from '@/components/dashboard/forms/siklus-tanam-drawer';
import { MobileBottomNav } from '@/components/dashboard/mobile-bottom-nav';
import { MobileNavHubSheet } from '@/components/dashboard/mobile-nav-hub-sheet';
import { NotificationDrawer } from '@/components/dashboard/notification-drawer';
import type { QuickAddOption } from '@/components/dashboard/quick-add-drawer';
import { QuickAddDrawer } from '@/components/dashboard/quick-add-drawer';
import { useBreadcrumbHistory } from '@/hooks/use-breadcrumb-history';
import {
    flushOfflineQueue,
    requestBackgroundSync,
    setAppBadge,
} from '@/lib/pwa';
import type {
    User,
    NotificationItem,
    ChapterPasar,
    Kecamatan,
    Lahan,
    JenisProduk,
    KategoriProduk,
    Bidang,
    SubBidang,
    Penanaman,
    BibitPohon,
} from '@/types/dashboard';
import type { BreadcrumbItem } from '@/types/navigation';

interface DashboardLayoutProps {
    children: React.ReactNode;
    title?: string;
    breadcrumbs?: BreadcrumbItem[];
    notifications?: NotificationItem[];
    master?: {
        chapters?: ChapterPasar[];
        kecamatans?: Kecamatan[];
        lahans?: Lahan[];
        jenisProduks?: JenisProduk[];
        kategoriProduks?: KategoriProduk[];
        bidangs?: Bidang[];
        subBidangs?: SubBidang[];
        petanis?: User[];
        admins?: User[];
        penanamans?: Penanaman[];
        bibitPohons?: BibitPohon[];
    };
}

/**
 * DashboardLayout - Shell Layout Utama Reusable untuk Semua Dashboard (Super Admin, Admin Pusat, Admin Chapter, Petani).
 * Mengintegrasikan Sidebar AgTech (Figma 14:13), TopAppBar, Drawer Cepat Tambah Data, Drawer Notifikasi Real-time Global,
 * serta modal drawer registrasi dan pengajuan global.
 */
export function DashboardLayout({
    children,
    breadcrumbs: customBreadcrumbs,
    notifications: customNotifications,
    master: customMaster,
}: DashboardLayoutProps) {
    const page = usePage();
    const authUser = page.props.auth?.user as User | undefined;
    const {
        breadcrumbs: resolvedBreadcrumbs,
        currentIndex: breadcrumbIndex,
        onItemClick: handleBreadcrumbClick,
    } = useBreadcrumbHistory(page.url, page.props, customBreadcrumbs);

    // Ambil notifikasi dari props lokal atau dari shared global Inertia props
    const notifications: NotificationItem[] =
        customNotifications ?? page.props.notifications ?? [];

    const unreadCount = notifications.filter((n) => n.is_unread).length;

    /**
     * Angka lencana pada ikon aplikasi mengikuti pengajuan yang menunggu
     * ditinjau. API-nya tidak ada di semua peramban; helper-nya no-op bila
     * demikian, jadi efek ini aman dipanggil di mana saja.
     */
    useEffect(() => {
        setAppBadge(unreadCount);
    }, [unreadCount]);

    /**
     * Kirim ulang laporan yang tertunda begitu perangkat kembali online, atau
     * saat service worker membangunkan halaman lewat Background Sync.
     */
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const handleOnline = () => {
            void flushOfflineQueue().then(requestBackgroundSync);
        };

        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === 'PROCESS_OFFLINE_QUEUE') {
                void flushOfflineQueue();
            }
        };

        window.addEventListener('online', handleOnline);
        navigator.serviceWorker?.addEventListener('message', handleMessage);

        // Sinkronkan sisa antrean dari sesi sebelumnya saat halaman dimuat.
        if (navigator.onLine) {
            void flushOfflineQueue().then(requestBackgroundSync);
        }

        return () => {
            window.removeEventListener('online', handleOnline);
            navigator.serviceWorker?.removeEventListener(
                'message',
                handleMessage,
            );
        };
    }, []);

    // Gabungkan master datasets: pastikan fallback ke page.props.master jika props lokal parsial
    const sharedMaster = page.props.master ?? {};
    const master = {
        chapters: customMaster?.chapters ?? sharedMaster.chapters ?? [],
        kecamatans: customMaster?.kecamatans ?? sharedMaster.kecamatans ?? [],
        lahans: customMaster?.lahans ?? sharedMaster.lahans ?? [],
        jenisProduks:
            customMaster?.jenisProduks ?? sharedMaster.jenisProduks ?? [],
        kategoriProduks:
            customMaster?.kategoriProduks ?? sharedMaster.kategoriProduks ?? [],
        bidangs: customMaster?.bidangs ?? sharedMaster.bidangs ?? [],
        subBidangs: customMaster?.subBidangs ?? sharedMaster.subBidangs ?? [],
        petanis: customMaster?.petanis ?? sharedMaster.petanis ?? [],
        admins: customMaster?.admins ?? sharedMaster.admins ?? [],
        penanamans:
            customMaster?.penanamans ??
            ((page.props as Record<string, unknown>).produk as Penanaman[]) ??
            [],
        bibitPohons:
            customMaster?.bibitPohons ?? sharedMaster.bibitPohons ?? [],
    };

    // State drawer global
    const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
    const [isNavHubOpen, setIsNavHubOpen] = useState(false);

    // State drawer form khusus yang dipicu dari Quick Add
    const [activeFormDrawer, setActiveFormDrawer] =
        useState<QuickAddOption | null>(null);

    const handleSelectQuickOption = (option: QuickAddOption) => {
        setActiveFormDrawer(option);
    };

    const handleBackToQuickAdd = () => {
        setActiveFormDrawer(null);
        setIsQuickAddOpen(true);
    };

    const chapters = master.chapters;
    const kecamatans = master.kecamatans;
    const lahans = master.lahans;
    const jenisProduks = master.jenisProduks;
    const kategoriProduks = master.kategoriProduks;
    const petanis = master.petanis;
    const admins = master.admins;
    const penanamans = master.penanamans;
    const bibitPohons = master.bibitPohons;

    return (
        <div className="flex min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
            {/* Sidebar Reusable (Desktop Persistent) */}
            <DashboardSidebar user={authUser} />

            {/* Main Content Shell */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* TopAppBar Header Reusable */}
                <DashboardHeader
                    user={authUser}
                    unreadNotificationCount={
                        notifications.filter((n) => n.is_unread).length
                    }
                    onOpenNotifications={() => setIsNotificationOpen(true)}
                    onOpenQuickAdd={() => setIsQuickAddOpen(true)}
                    onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
                />

                {/* Page View Slot */}
                <main className="min-h-[calc(100vh+280px)] flex-1 p-4 pb-36 sm:p-6 sm:pb-36 lg:pb-36">
                    {resolvedBreadcrumbs.length > 0 && (
                        <div className="mb-4 sm:mb-5">
                            <Breadcrumbs
                                breadcrumbs={resolvedBreadcrumbs}
                                currentIndex={breadcrumbIndex}
                                onItemClick={handleBreadcrumbClick}
                            />
                        </div>
                    )}
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Thumb Navigation */}
            <MobileBottomNav
                user={authUser}
                onOpenQuickAdd={() => setIsQuickAddOpen(true)}
                onOpenNavHub={() => setIsNavHubOpen(true)}
            />

            {/* Mobile Nav Hub Sheet */}
            <MobileNavHubSheet
                isOpen={isNavHubOpen}
                onClose={() => setIsNavHubOpen(false)}
                user={authUser}
            />

            {/* Global Command Palette (Ctrl+K) */}
            <CommandPalette
                isOpen={isCommandPaletteOpen}
                onClose={() => setIsCommandPaletteOpen(false)}
                onOpenQuickAdd={() => setIsQuickAddOpen(true)}
                onOpenDrawer={(option) => setActiveFormDrawer(option)}
                user={authUser}
            />

            {/* Quick Add Slide-Over Drawer */}
            <QuickAddDrawer
                isOpen={isQuickAddOpen}
                onClose={() => setIsQuickAddOpen(false)}
                onSelectOption={handleSelectQuickOption}
                userRole={authUser?.role}
            />

            {/* Notification Slide-Over Drawer */}
            <NotificationDrawer
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                notifications={notifications}
            />

            {/* Drawer Form Terbuka Berdasarkan Aksi Quick Add (Lazy Mounted) */}
            {activeFormDrawer === 'chapter' && (
                <ChapterPasarDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    kecamatans={kecamatans}
                    admins={admins}
                />
            )}

            {activeFormDrawer === 'kecamatan' && (
                <KecamatanDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    chapters={chapters}
                />
            )}

            {activeFormDrawer === 'lahan' && (
                <LahanDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    kecamatans={kecamatans}
                    petanis={petanis}
                />
            )}

            {/* 1. Master Jenis Produk (Katalog & Durasi Panen) */}
            {activeFormDrawer === 'master_jenis' && (
                <JenisProdukDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    kategoriProduks={kategoriProduks}
                />
            )}

            {/* 1.1 Tambah Produk Katalog ke Etalase */}
            {activeFormDrawer === 'katalog' && (
                <ProdukKatalogDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    jenisProduks={jenisProduks}
                />
            )}

            {/* 2. Catat Siklus Tanam & Panen di Lahan */}
            {activeFormDrawer === 'siklus_tanam' && (
                <SiklusTanamDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    jenisProduks={jenisProduks}
                    lahans={lahans}
                />
            )}

            {/* 3. Pengajuan Laporan Panen Petani */}
            {activeFormDrawer === 'laporan_panen' && (
                <LaporanPanenDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    penanamans={penanamans}
                    lahans={lahans}
                />
            )}

            {/* 4. Pengajuan Laporan Tanam Petani */}
            {activeFormDrawer === 'laporan_tanam' && (
                <LaporanTanamDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    penanamans={penanamans}
                    lahans={lahans}
                />
            )}

            {/* 5. Pengajuan Laporan Bibit Pohon Petani */}
            {activeFormDrawer === 'laporan_bibit' && (
                <LaporanBibitDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    bibitPohons={bibitPohons}
                    lahans={lahans}
                />
            )}

            {/* 6. Pengajuan Perubahan Data Petani */}
            {activeFormDrawer === 'perubahan_data' && (
                <PerubahanDataDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    penanamans={penanamans}
                    jenisProduks={jenisProduks}
                />
            )}

            {activeFormDrawer === 'petani' && (
                <PetaniDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    chapters={chapters}
                />
            )}

            {activeFormDrawer === 'admin' && (
                <AdminDrawer
                    isOpen={true}
                    onClose={() => setActiveFormDrawer(null)}
                    onBack={handleBackToQuickAdd}
                    chapters={chapters}
                />
            )}
        </div>
    );
}

export default DashboardLayout;
