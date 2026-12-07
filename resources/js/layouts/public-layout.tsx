import type { ReactNode } from 'react';
import { Footer } from '@/components/landing/footer';
import { TopNavBar } from '@/components/landing/top-nav-bar';

/**
 * Kerangka halaman publik (beranda & katalog) tanpa autentikasi: bilah navigasi
 * atas, isi, lalu footer. Didaftarkan sebagai default layout lewat `app.tsx`
 * agar halaman publik tidak lagi menyusun chrome-nya sendiri-sendiri.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
            <TopNavBar />
            <div className="flex-1">{children}</div>
            {/* safe-bottom melindungi footer dari gesture bar perangkat berjari. */}
            <div className="safe-bottom">
                <Footer />
            </div>
        </div>
    );
}
