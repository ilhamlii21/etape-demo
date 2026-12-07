import { Link } from '@inertiajs/react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants/routes';

export function HeroSection() {
    return (
        <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-border/80 bg-card p-6 shadow-botanical-sm lg:grid-cols-12 lg:p-10">
                {/* Text Content (Left) */}
                <div className="flex flex-col gap-4 lg:col-span-6">
                    <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-primary">
                            PORTAL EKOSISTEM AGRIKULTUR
                        </span>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl lg:leading-tight">
                            Etalase Pertanian
                            <br className="hidden sm:inline" />
                            Kabupaten Banyumas
                        </h1>
                    </div>

                    <p className="max-w-lg text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        Integrasi data jenis produk pertanian Banyumas dari hulu
                        hingga hilir. Pantau sebaran lahan, estimasi siklus
                        tanam, dan katalog produk unggulan daerah secara
                        transparan dan berkecepatan tinggi.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <Button asChild size="default" className="gap-1.5">
                            <Link href="/katalog">
                                <ShoppingBag className="size-4" />
                                <span>Buka Katalog Produk</span>
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="secondary"
                            size="default"
                            className="gap-1.5"
                        >
                            <Link href={APP_ROUTES.STATISTIK}>
                                <span>Statistik</span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Hero Image (Right) */}
                <div className="relative h-64 w-full overflow-hidden rounded-xl border border-border/60 bg-muted sm:h-80 lg:col-span-6 lg:h-96">
                    <img
                        src="/images/landing/hero-aerial.webp"
                        alt="Aerial Pemetaan Lahan Sawah Banyumas"
                        className="h-full w-full rounded-xl object-cover transition-transform duration-300"
                    />
                </div>
            </div>
        </section>
    );
}
