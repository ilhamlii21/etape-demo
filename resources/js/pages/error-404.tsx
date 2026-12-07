import { Head, Link, usePage } from '@inertiajs/react';
import { Home } from 'lucide-react';
import { BrandLeafLogo } from '@/components/dashboard/brand-leaf-logo';
import { FarmerSilhouette } from '@/components/farmer-silhouette';

interface Error404Props {
    status?: number;
}

export default function Error404({ status = 404 }: Error404Props) {
    const { auth } = usePage().props;
    const homeUrl = auth?.user ? '/dashboard' : '/';
    const buttonLabel = auth?.user
        ? 'Kembali ke Dashboard'
        : 'Kembali ke Beranda';

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#021b14] font-sans text-white antialiased selection:bg-[#00ff46] selection:text-black">
            <Head title={`${status} - Page Not Found`} />

            {/* Ambient Background & Radial Glow */}
            <div
                className="pointer-events-none absolute -top-40 left-1/2 h-[750px] w-[750px] -translate-x-1/2 rounded-full bg-[#023b2c] opacity-75 blur-[140px]"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute top-1/4 left-1/2 h-[450px] w-[500px] -translate-x-1/2 rounded-full bg-[#00ff46]/10 blur-[120px]"
                aria-hidden="true"
            />

            {/* Subtle botanical dust / glowing specks */}
            <div
                className="pointer-events-none absolute top-28 left-[18%] h-2 w-2 animate-pulse rounded-full bg-emerald-400/50 blur-[1px]"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute top-44 right-[22%] h-2.5 w-2.5 rounded-full bg-emerald-300/40 blur-[1px]"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute bottom-48 left-[24%] h-1.5 w-1.5 rounded-full bg-[#00ff46]/60 blur-[1px]"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute right-[26%] bottom-36 h-2 w-2 animate-pulse rounded-full bg-emerald-400/40 blur-[1px]"
                aria-hidden="true"
            />

            {/* Main Stage Container */}
            <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
                {/* Center Content: 3D Sculpture & Typography */}
                <main className="flex w-full max-w-4xl flex-col items-center justify-center py-6 text-center">
                    {/* 3D Typographic Sculpture: 4 [0+Farmer] 4 */}
                    <div className="relative flex items-center justify-center select-none">
                        {/* Ambient Light Cone backdrop */}
                        <div
                            className="pointer-events-none absolute inset-0 -top-12 mx-auto h-[320px] w-[320px] rounded-full bg-gradient-to-b from-[#0eac5b]/20 to-transparent blur-3xl sm:h-[400px] sm:w-[450px]"
                            aria-hidden="true"
                        />

                        {/* Digits Container */}
                        <div className="relative flex items-center justify-center gap-1 font-extrabold tracking-tighter sm:gap-4 md:gap-6">
                            {/* Left '4' (White Marble Gloss) */}
                            <span
                                className="inline-block -rotate-[1.5deg] text-[120px] leading-none text-white drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)] [text-shadow:_0_3px_0_#e2e8f0,_0_6px_0_#cbd5e1,_0_10px_0_#94a3b8,_0_16px_25px_rgba(0,0,0,0.7)] sm:text-[180px] md:text-[240px] lg:text-[280px]"
                                aria-hidden="true"
                            >
                                4
                            </span>

                            {/* Center '0' with Farmer Silhouette */}
                            <div className="relative inline-flex items-center justify-center">
                                <span
                                    className="inline-block scale-105 text-[128px] leading-none text-[#00ff46] [text-shadow:_0_0_35px_rgba(0,255,70,0.75),_0_0_80px_rgba(14,172,91,0.5),_0_12px_24px_#0f6a28] sm:text-[192px] md:text-[256px] lg:text-[300px]"
                                    aria-hidden="true"
                                >
                                    0
                                </span>

                                {/* Farmer Silhouette (Figma Node 1:22) */}
                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <FarmerSilhouette className="h-[96%] w-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]" />
                                </div>
                            </div>

                            {/* Right '4' (White Marble Gloss) */}
                            <span
                                className="inline-block rotate-[1.5deg] text-[120px] leading-none text-white drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)] [text-shadow:_0_3px_0_#e2e8f0,_0_6px_0_#cbd5e1,_0_10px_0_#94a3b8,_0_16px_25px_rgba(0,0,0,0.7)] sm:text-[180px] md:text-[240px] lg:text-[280px]"
                                aria-hidden="true"
                            >
                                4
                            </span>
                        </div>
                    </div>

                    {/* Sculpture Contact Shadow */}
                    <div
                        className="pointer-events-none -mt-4 h-5 w-48 rounded-full bg-black/60 blur-xl sm:-mt-8 sm:h-7 sm:w-96 md:w-[480px]"
                        aria-hidden="true"
                    />

                    {/* Information Box: Brand + Headline + Description + Button */}
                    <div className="mt-8 flex flex-col items-center text-center sm:mt-10">
                        {/* Brand Badge */}
                        <Link
                            href={homeUrl}
                            className="group inline-flex items-center gap-2.5 rounded-md px-2 py-1 transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                            <BrandLeafLogo className="h-6 w-[18px] drop-shadow-[0_2px_8px_rgba(14,172,91,0.4)] transition-transform duration-300 group-hover:scale-105" />
                            <span className="text-base font-semibold tracking-tight text-white sm:text-lg">
                                Etalase Pertanian
                            </span>
                        </Link>

                        {/* Headline */}
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl md:text-[40px]">
                            Page Not Found
                        </h1>

                        {/* Subtitle */}
                        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base md:text-lg">
                            Data atau tautan yang Anda cari tidak tersedia. Yuk
                            balik lagi ke dashboard etapebanyumas.id
                        </p>

                        {/* Action Button */}
                        <div className="mt-6 sm:mt-8">
                            <Link
                                href={homeUrl}
                                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-emerald-500/40 bg-[#0f6a28] px-7 py-3.5 text-sm font-medium text-white shadow-[0_4px_25px_rgba(15,106,40,0.4)] transition-all duration-200 hover:scale-[1.02] hover:bg-[#0c5720] hover:shadow-[0_6px_30px_rgba(15,106,40,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#021b14] active:scale-[0.98] sm:text-base"
                            >
                                <Home className="h-5 w-5" aria-hidden="true" />
                                <span>{buttonLabel}</span>
                            </Link>
                        </div>
                    </div>
                </main>

                {/* Footer Note */}
                <footer className="absolute bottom-4 w-full text-center text-xs text-slate-500">
                    &copy; {new Date().getFullYear()} Etalase Pertanian. Hak
                    Cipta Dilindungi.
                </footer>
            </div>
        </div>
    );
}
