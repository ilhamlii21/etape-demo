import { Link, usePage } from '@inertiajs/react';
import { Sun, Moon, Menu, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { BrandLeafLogo } from '@/components/dashboard/brand-leaf-logo';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { APP_ROUTES } from '@/constants/routes';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, login } from '@/routes';

/** Tautan publik yang tampil di bilah atas desktop dan menu mobile. */
const TAUTAN_NAVIGASI = [
    { label: 'Katalog', href: APP_ROUTES.KATALOG },
    { label: 'Statistik', href: APP_ROUTES.STATISTIK },
    { label: 'Berita Pasar', href: '/#berita' },
    {
        label: 'Info Harga Pasar (SIGAOKMAS)',
        href: APP_ROUTES.SIGAOKMAS,
        luar: true,
    },
];

export function TopNavBar() {
    const { auth } = usePage().props;
    const { url } = usePage();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [isMenuTerbuka, setIsMenuTerbuka] = useState(false);

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className="safe-top sticky top-0 z-50 w-full border-b border-border/80 bg-card/85 backdrop-blur-md transition-colors">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Sisi Kiri: Menu Mobile di mobile (menggantikan Logo), Logo di desktop */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsMenuTerbuka(true)}
                        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
                        aria-label="Buka Menu"
                    >
                        <Menu className="size-5" />
                    </button>

                    <Link
                        href="/"
                        className="hidden items-center gap-2 md:flex"
                    >
                        <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <BrandLeafLogo className="h-5 w-auto" />
                        </div>
                        <span className="text-base font-bold tracking-tight text-foreground">
                            ETAPE Banyumas
                        </span>
                    </Link>
                </div>

                {/* Tautan navigasi (desktop) */}
                <nav className="hidden items-center gap-6 md:flex">
                    {TAUTAN_NAVIGASI.map((tautan) => {
                        const isActive =
                            !tautan.luar &&
                            tautan.href !== '/' &&
                            !tautan.href.startsWith('/#') &&
                            url.startsWith(tautan.href);

                        return tautan.luar ? (
                            <a
                                key={tautan.href}
                                href={tautan.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
                            >
                                {tautan.label}
                            </a>
                        ) : (
                            <Link
                                key={tautan.href}
                                href={tautan.href}
                                className={`text-xs font-semibold transition-colors hover:text-primary ${
                                    isActive
                                        ? 'text-primary'
                                        : 'text-muted-foreground'
                                }`}
                            >
                                {tautan.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Aksi */}
                <div className="flex items-center gap-3 sm:gap-4">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        title={
                            resolvedAppearance === 'dark'
                                ? 'Beralih ke Mode Terang'
                                : 'Beralih ke Mode Gelap'
                        }
                        aria-label="Ganti Tema"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4 text-status-warning-foreground" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </button>

                    {auth?.user ? (
                        <Button
                            asChild
                            size="sm"
                            className="h-9 px-3.5 text-xs font-semibold"
                        >
                            <Link href={dashboard()}>Dashboard</Link>
                        </Button>
                    ) : (
                        <Button
                            asChild
                            size="sm"
                            className="h-9 px-3.5 text-xs font-semibold"
                        >
                            <Link href={login()}>Masuk</Link>
                        </Button>
                    )}
                </div>
            </div>

            <Sheet open={isMenuTerbuka} onOpenChange={setIsMenuTerbuka}>
                <SheetContent side="bottom" className="safe-bottom">
                    <SheetHeader>
                        <SheetTitle className="text-sm">Menu</SheetTitle>
                    </SheetHeader>
                    <nav className="flex flex-col px-2 pb-4">
                        {TAUTAN_NAVIGASI.map((tautan) => {
                            const isActive =
                                !tautan.luar &&
                                tautan.href !== '/' &&
                                !tautan.href.startsWith('/#') &&
                                url.startsWith(tautan.href);

                            return tautan.luar ? (
                                <a
                                    key={tautan.href}
                                    href={tautan.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsMenuTerbuka(false)}
                                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                                >
                                    {tautan.label}
                                    <ExternalLink className="size-3.5 text-muted-foreground" />
                                </a>
                            ) : (
                                <Link
                                    key={tautan.href}
                                    href={tautan.href}
                                    onClick={() => setIsMenuTerbuka(false)}
                                    className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors ${
                                        isActive
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-foreground hover:bg-muted'
                                    }`}
                                >
                                    {tautan.label}
                                </Link>
                            );
                        })}
                    </nav>
                </SheetContent>
            </Sheet>
        </header>
    );
}
