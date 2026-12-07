import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col items-center justify-center bg-linear-to-t from-[#0F6A28E6] to-[#0F6A281A] p-10 text-white lg:flex">
                <img
                    src="/images/login/hero.webp"
                    className="absolute inset-0 w-full object-cover mix-blend-multiply"
                />
                <Link
                    href={home()}
                    className="relative z-20 flex flex-col items-center justify-center text-5xl font-bold"
                >
                    <AppLogoIcon className="m-2 size-24 fill-current text-white" />
                    {name}
                </Link>
                <p className="relative z-20 m-4 text-base font-normal">
                    Mendorong Pertumbuhan Sektor Pertanian Secara Berkelanjutan
                </p>
            </div>
            <div className="relative z-20 w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:max-w-lg">
                    <Link
                        href={home()}
                        className="relative z-20 flex items-center justify-center lg:hidden"
                    >
                        <AppLogoIcon className="h-10 fill-current text-black sm:h-12" />
                    </Link>
                    <div className="mb-12 flex flex-col items-start gap-2 sm:items-center sm:text-center">
                        <h1 className="w-full text-left text-4xl font-bold">
                            {title}
                        </h1>
                        <p className="w-full text-left text-base text-balance text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
