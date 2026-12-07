import { Link } from '@inertiajs/react';
import { APP_ROUTES } from '@/constants/routes';

export function Footer() {
    return (
        <footer className="mt-8 w-full border-t border-border/80 bg-card py-8 text-foreground transition-colors">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                    {/* Brand & Copyright (Left - 6 Cols) */}
                    <div className="flex flex-col gap-2 md:col-span-6">
                        <span className="text-base font-bold tracking-tight text-foreground">
                            ETAPE Banyumas
                        </span>
                        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                            Platform integrasi data jenis produk dan katalog
                            pertanian resmi Kabupaten Banyumas. Mendorong
                            efisiensi melalui desain berkinerja tinggi.
                        </p>
                        <p className="pt-2 text-[11px] text-muted-foreground/80">
                            © 2026 Pemerintah Kabupaten Banyumas. Dinas
                            Pertanian & Ketahanan Pangan.
                        </p>
                    </div>

                    {/* Links Column 1: Navigasi (Right - 3 Cols) */}
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                        <span className="text-xs font-bold text-muted-foreground">
                            Navigasi
                        </span>
                        <Link
                            href={APP_ROUTES.KATALOG}
                            className="text-xs text-muted-foreground transition-colors hover:text-primary"
                        >
                            Katalog
                        </Link>
                        <Link
                            href={APP_ROUTES.STATISTIK}
                            className="text-xs text-muted-foreground transition-colors hover:text-primary"
                        >
                            Statistik
                        </Link>
                        <a
                            href="/sigaokmas"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted-foreground transition-colors hover:text-primary"
                        >
                            Info Harga Pasar (SIGAOKMAS)
                        </a>
                    </div>

                    {/* Links Column 2: Legal & Akses (Right - 3 Cols) */}
                    <div className="flex flex-col gap-1.5 md:col-span-3">
                        <span className="text-xs font-bold text-muted-foreground">
                            Legal & Akses
                        </span>
                        <a
                            href="/login"
                            className="text-xs text-muted-foreground transition-colors hover:text-primary"
                        >
                            Portal Masuk Admin & Petani
                        </a>
                        <span className="text-xs text-muted-foreground/60">
                            Standar Privasi Data Petani Terlindungi
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
