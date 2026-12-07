import { Link } from '@inertiajs/react';
import { ArrowRight, Sprout, Users } from 'lucide-react';
import React from 'react';
import { APP_ROUTES } from '@/constants/routes';

export interface LandingStats {
    total_petani?: number;
    total_panen_raya?: number;
}

interface StatsDashboardProps {
    stats?: LandingStats;
}

export function StatsDashboard({ stats }: StatsDashboardProps) {
    const totalPetani = stats?.total_petani ?? 0;
    const totalPanenRaya = stats?.total_panen_raya ?? 0;

    return (
        <section
            id="statistik"
            className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8"
        >
            <div className="mb-2.5 flex items-center justify-end">
                <Link
                    href={APP_ROUTES.STATISTIK}
                    className="group inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:underline"
                >
                    <span>Lihat Statistik</span>
                    <ArrowRight
                        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                    />
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Stat 1 */}
                <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm transition-colors">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="size-4 text-primary" />
                        <span className="text-xs font-semibold">
                            Petani Mitra
                        </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                        <span className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            {totalPetani.toLocaleString('id-ID')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            Terdaftar
                        </span>
                    </div>
                </div>

                {/* Stat 2 */}
                <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm transition-colors">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Sprout className="size-4 text-primary" />
                        <span className="text-xs font-semibold">
                            Jumlah Panen Raya
                        </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                        <span className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            {totalPanenRaya.toLocaleString('id-ID')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            Panen Terealisasi
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
