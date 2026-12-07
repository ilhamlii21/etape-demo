import { Link } from '@inertiajs/react';
import {
    Newspaper,
    ShoppingBag,
    BarChart3,
    ExternalLink,
    Sprout,
    Building2,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';

const quickAccessItems = [
    {
        title: 'Katalog Produk',
        href: '/katalog',
        icon: ShoppingBag,
        isExternal: false,
        isInertia: true,
    },
    {
        title: 'Info Harga (SIGAOKMAS)',
        href: '/sigaokmas',
        icon: ExternalLink,
        isExternal: true,
        isInertia: false,
    },
    {
        title: 'Statistik',
        href: APP_ROUTES.STATISTIK,
        icon: BarChart3,
        isExternal: false,
        isInertia: true,
    },
    {
        title: 'Berita Pasar',
        href: '#berita',
        icon: Newspaper,
        isExternal: false,
        isInertia: false,
    },
    {
        title: 'Produk Unggulan',
        href: '#produk',
        icon: Sprout,
        isExternal: false,
        isInertia: false,
    },
    {
        title: 'Distribusi Chapter',
        href: '/katalog',
        icon: Building2,
        isExternal: false,
        isInertia: true,
    },
];

export function QuickAccessGrid() {
    return (
        <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <h2 className="mb-4 text-base font-bold tracking-tight text-foreground">
                Akses Cepat Layanan
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {quickAccessItems.map((item) => {
                    const IconComponent = item.icon;
                    const content = (
                        <>
                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                <IconComponent className="size-4.5" />
                            </div>
                            <span className="line-clamp-1 text-center text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                                {item.title}
                            </span>
                        </>
                    );

                    const classes =
                        'group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 shadow-botanical-sm transition-all duration-150 hover:border-primary/50';

                    if (item.isInertia) {
                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className={classes}
                            >
                                {content}
                            </Link>
                        );
                    }

                    return (
                        <a
                            key={item.title}
                            href={item.href}
                            target={item.isExternal ? '_blank' : undefined}
                            rel={
                                item.isExternal
                                    ? 'noopener noreferrer'
                                    : undefined
                            }
                            className={classes}
                        >
                            {content}
                        </a>
                    );
                })}
            </div>
        </section>
    );
}
