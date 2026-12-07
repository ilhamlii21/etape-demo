import { Head } from '@inertiajs/react';
import { HeroSection } from '@/components/landing/hero-section';
import { NewsAndProducts } from '@/components/landing/news-and-products';
import { QuickAccessGrid } from '@/components/landing/quick-access-grid';
import { StatsDashboard } from '@/components/landing/stats-dashboard';
import type { LandingStats } from '@/components/landing/stats-dashboard';
import type { ProdukKatalog } from '@/types/dashboard';

interface WelcomeProps {
    produkUnggulan?: ProdukKatalog[];
    stats?: LandingStats;
}

export default function Welcome({ produkUnggulan = [], stats }: WelcomeProps) {
    return (
        <>
            <Head title="ETAPE BMS" />

            <main className="space-y-6 pb-12 sm:space-y-10">
                <HeroSection />
                <StatsDashboard stats={stats} />
                <QuickAccessGrid />
                <NewsAndProducts produkUnggulan={produkUnggulan} />
            </main>
        </>
    );
}
