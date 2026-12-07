/**
 * Pemberitahuan saat tautan entitas mendarat di daftar yang tidak memuat
 * barisnya.
 *
 * Penyebabnya bisa dua, dan keduanya tidak bisa dibedakan dari sisi klien:
 * entitasnya sudah tidak ada, atau halaman tujuannya menyaring data per
 * lingkup peran sehingga baris itu tidak ikut dikirim. Yang tidak boleh
 * terjadi adalah diam: pengguna melihat daftar tanpa penanda dan tidak tahu
 * tautannya gagal. Parameter `id` juga dibersihkan setelah diberitahukan, agar
 * sorotan yang tidak pernah muncul tidak menetap di bilah alamat.
 */
import { router, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { PESAN_TARGET_TIDAK_DITEMUKAN } from '@/constants/filters';
import { PARAM_ID } from '@/constants/params';

interface FocusTargetNoticeProps {
    /** Nilai parameter `id` halaman ini; `null` berarti tidak ada tautan target. */
    urlId: string | null;
    /**
     * Data yang dikirim server untuk halaman ini. Cukup daftar yang relevan
     * dengan `urlId`; pemeriksaannya hanya mencari `id` di dalamnya.
     */
    sumber: readonly { id: string }[];
}

export function FocusTargetNotice({ urlId, sumber }: FocusTargetNoticeProps) {
    const page = usePage();
    const dilaporkan = useRef<string | null>(null);

    useEffect(() => {
        if (!urlId || dilaporkan.current === urlId) {
            return;
        }

        if (sumber.some((baris) => baris.id === urlId)) {
            return;
        }

        dilaporkan.current = urlId;
        toast.info(PESAN_TARGET_TIDAK_DITEMUKAN);

        const params = new URLSearchParams(
            new URL(page.url, 'http://localhost').searchParams,
        );
        params.delete(PARAM_ID);

        const query = params.toString();
        const base = page.url.split('?')[0];

        router.get(
            query ? `${base}?${query}` : base,
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, [urlId, sumber, page.url]);

    return null;
}

export default FocusTargetNotice;
