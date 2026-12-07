import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { EntityKind } from '@/constants/entity-links';
import { resolveEntityLink } from '@/constants/entity-links';
import { cn } from '@/lib/utils';
import type { User } from '@/types/dashboard';

interface EntityLinkProps {
    kind: EntityKind;
    /** Id entitas tujuan; tanpa id teks dirender apa adanya tanpa tautan. */
    id?: string | null;
    /** Nama entitas, menjadi kata kunci awal halaman tujuan. */
    nama?: string | null;
    /** Seksi halaman tujuan untuk entitas yang tinggal di halaman berseksi. */
    seksi?: string;
    /** Dijalankan sebelum navigasi; dipakai drawer untuk menutup dirinya. */
    onClick?: () => void;
    className?: string;
    children: ReactNode;
}

/**
 * EntityLink - teks entitas yang menjadi tautan langsung ke halamannya.
 *
 * Tiga perilaku yang disengaja:
 * - Tampilannya sama dengan teks sekitarnya; penanda tautan hanya muncul saat
 *   hover (garis bawah + warna primer), supaya halaman tidak menjadi bising.
 * - Tanpa id entitas, atau saat peran tidak punya halaman tujuan sama sekali,
 *   teks dirender sebagai teks biasa — tanpa hover dan tanpa `title` yang
 *   menjanjikan halaman terlarang. Datanya tetap tampil; hanya tautannya yang
 *   tidak ada.
 * - Nama aksesibilitas diambil dari teks yang tampak (nama entitas), bukan dari
 *   `title`; `aria-label` justru akan menenggelamkan nama entitas di pembaca
 *   layar.
 */
export default function EntityLink({
    kind,
    id,
    nama,
    seksi,
    onClick,
    className,
    children,
}: EntityLinkProps) {
    const page = usePage();
    const role = (page.props.auth?.user as User | undefined)?.role;
    const link = resolveEntityLink({ kind, id, nama, seksi }, role);

    if (!link) {
        return <span className={className}>{children}</span>;
    }

    return (
        <Link
            href={link.href}
            title={link.label}
            onClick={onClick}
            className={cn(
                'rounded-sm transition-colors duration-150 hover:text-primary hover:underline hover:decoration-current hover:underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden',
                className,
            )}
        >
            {children}
        </Link>
    );
}
