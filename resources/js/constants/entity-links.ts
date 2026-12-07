/**
 * Registri tautan entitas (peta graf antar-entitas).
 *
 * Satu tempat memetakan jenis entitas ke halaman pemiliknya, kunci parameter
 * `id` (kamus bab 16), peran minimum yang berhak, dan label aksesibilitasnya.
 * Menambah entitas baru = menambah satu baris di sini, bukan menyalin pola
 * URL ke seluruh komponen.
 *
 * Nilai URL tetap milik `constants/routes.ts`; registri ini hanya merangkai
 * rute + parameter, sehingga tidak ada rute yang dieja dua kali.
 */
import {
    PARAM_ID,
    PARAM_SEARCH,
    PARAM_SEKSI_KEY,
    PARAM_TAB,
    TAB_RINGKASAN_PETANI,
} from '@/constants/params';
import { USER_ROLES } from '@/constants/roles';
import type { UserRole } from '@/constants/roles';
import { APP_ROUTES } from '@/constants/routes';

export const ENTITY_KIND = {
    BIDANG: 'bidang',
    SUB_BIDANG: 'sub_bidang',
    KATEGORI_PRODUK: 'kategori_produk',
    JENIS_PRODUK: 'jenis_produk',
    LAHAN: 'lahan',
    PETANI: 'petani',
    KECAMATAN: 'kecamatan',
    CHAPTER: 'chapter',
    SIKLUS_TANAM: 'siklus_tanam',
    BIBIT_POHON: 'bibit_pohon',
    PRODUK_KATALOG: 'produk_katalog',
    ADMIN: 'admin',
    PENGAJUAN: 'pengajuan',
    PESANAN: 'pesanan',
} as const;

export type EntityKind = (typeof ENTITY_KIND)[keyof typeof ENTITY_KIND];

interface EntityLinkDef {
    /** Halaman pemilik entitas; rute datang dari `APP_ROUTES`. */
    base: string;
    /** Seluruh peran yang halaman tujuannya dapat dibuka (hierarki berjenjang). */
    roles: readonly UserRole[];
    /** Label aksesibilitas; dipakai apa adanya sebagai `title`. */
    label: string;
    /**
     * Tujuan alternatif saat peran pengguna tidak berhak membuka `base`.
     *
     * Kasusnya Petani Mitra, yang tidak punya halaman Data Lahan maupun Data
     * Petani Mitra; lahan dan petaninya hanya muncul sebagai seksi Ringkasan.
     * Tanpa fallback, tautan itu mati bagi satu-satunya peran yang paling sering
     * membukanya.
     */
    fallback?: {
        base: string;
        roles: readonly UserRole[];
        /** Nilai `tab` halaman alternatif agar seksi yang memuat entitas aktif. */
        tab: string;
    };
}

const SEMUA_PERAN: readonly UserRole[] = [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.ADMIN_PUSAT,
    USER_ROLES.ADMIN_CHAPTER,
    USER_ROLES.PETANI,
];

const ADMIN_PUSAT_KE_ATAS: readonly UserRole[] = [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.ADMIN_PUSAT,
];

const ADMIN_CHAPTER_KE_ATAS: readonly UserRole[] = [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.ADMIN_PUSAT,
    USER_ROLES.ADMIN_CHAPTER,
];

const ENTITY_LINKS: Record<EntityKind, EntityLinkDef> = {
    [ENTITY_KIND.BIDANG]: {
        base: APP_ROUTES.DASHBOARD_BIDANG,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka bidang terkait',
    },
    [ENTITY_KIND.SUB_BIDANG]: {
        base: APP_ROUTES.DASHBOARD_SUB_BIDANG,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka sub bidang terkait',
    },
    [ENTITY_KIND.KATEGORI_PRODUK]: {
        base: APP_ROUTES.DASHBOARD_KATEGORI_PRODUK,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka kategori produk terkait',
    },
    [ENTITY_KIND.LAHAN]: {
        base: APP_ROUTES.DASHBOARD_LAHAN,
        roles: ADMIN_CHAPTER_KE_ATAS,
        label: 'Buka lahan terkait',
        fallback: {
            base: APP_ROUTES.DASHBOARD,
            roles: [USER_ROLES.PETANI],
            tab: TAB_RINGKASAN_PETANI.LAHAN,
        },
    },
    [ENTITY_KIND.PETANI]: {
        base: APP_ROUTES.DASHBOARD_PETANI,
        roles: ADMIN_CHAPTER_KE_ATAS,
        label: 'Buka petani mitra terkait',
    },
    [ENTITY_KIND.KECAMATAN]: {
        base: APP_ROUTES.DASHBOARD_KECAMATAN,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka kecamatan terkait',
    },
    [ENTITY_KIND.CHAPTER]: {
        base: APP_ROUTES.DASHBOARD_CHAPTER_PASAR,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka chapter terkait',
    },
    [ENTITY_KIND.JENIS_PRODUK]: {
        base: APP_ROUTES.DASHBOARD_JENIS_PRODUK,
        roles: ADMIN_PUSAT_KE_ATAS,
        label: 'Buka jenis produk terkait',
    },
    [ENTITY_KIND.SIKLUS_TANAM]: {
        base: APP_ROUTES.DASHBOARD_SIKLUS_TANAM,
        roles: SEMUA_PERAN,
        label: 'Buka siklus tanam terkait',
    },
    [ENTITY_KIND.BIBIT_POHON]: {
        base: APP_ROUTES.DASHBOARD_BIBIT_POHON,
        roles: SEMUA_PERAN,
        label: 'Buka bibit pohon terkait',
    },
    [ENTITY_KIND.PRODUK_KATALOG]: {
        base: APP_ROUTES.DASHBOARD_PRODUK_KATALOG,
        roles: ADMIN_CHAPTER_KE_ATAS,
        label: 'Buka produk katalog terkait',
    },
    [ENTITY_KIND.ADMIN]: {
        base: APP_ROUTES.DASHBOARD_ADMIN,
        roles: [USER_ROLES.SUPER_ADMIN],
        label: 'Buka akun admin terkait',
    },
    [ENTITY_KIND.PENGAJUAN]: {
        base: APP_ROUTES.DASHBOARD_PELAPORAN,
        roles: ADMIN_CHAPTER_KE_ATAS,
        label: 'Buka pengajuan terkait',
        // Pusat Pelaporan dijaga admin; Petani Mitra hanya melihat pengajuannya
        // sendiri, dan itu ada di seksi Ringkasan miliknya.
        fallback: {
            base: APP_ROUTES.DASHBOARD,
            roles: [USER_ROLES.PETANI],
            tab: TAB_RINGKASAN_PETANI.PENGAJUAN,
        },
    },
    [ENTITY_KIND.PESANAN]: {
        base: APP_ROUTES.DASHBOARD_PESANAN,
        roles: ADMIN_CHAPTER_KE_ATAS,
        label: 'Buka pesanan terkait',
    },
};

export interface EntityLinkTarget {
    kind: EntityKind;
    id?: string | null;
    /**
     * Nama entitas. Dipakai **hanya** bila entitas tidak punya id: tanpa id,
     * satu-satunya penunjuk yang tersisa adalah kata kunci pencarian.
     */
    nama?: string | null;
    /**
     * Parameter tambahan halaman tujuan. Hanya `seksi` yang sah (kamus bab 16),
     * dipakai entitas yang tinggal di halaman berseksi seperti bibit pohon.
     */
    seksi?: string;
}

export interface EntityLinkHref {
    href: string;
    label: string;
}

/**
 * Rangkai tautan entitas, atau `null` bila tautan tidak boleh dirender.
 *
 * Kontrak identitas (kamus bab 16):
 * - `id` **otoritatif**. Bila ada, hanya `id` yang dikirim. Menyertakan
 *   `search` bersamanya berbahaya: halaman tujuan menyaring dengan pola OR
 *   (`matchName || matchId`), sehingga entitas lain bernama sama ikut lolos,
 *   baris target kehilangan penanda, dan pengguna harus menebak barisnya.
 * - `nama` hanya menjadi kata kunci bila `id` **tidak ada**. Tautan seperti itu
 *   menyempitkan daftar, bukan menunjuk satu baris.
 *
 * `null` dikembalikan saat tidak ada penunjuk sama sekali, saat peran pengguna
 * tidak berhak membuka halaman tujuan, maupun saat entitas hanya punya nama
 * tetapi peran itu memakai tujuan alternatif (`fallback`) yang menuntut id.
 * Pemanggil yang memutuskan teks penggantinya; komponen `EntityLink` merender
 * teks biasa pada kasus itu.
 */
export function resolveEntityLink(
    target: EntityLinkTarget,
    role?: string | null,
): EntityLinkHref | null {
    const def = ENTITY_LINKS[target.kind];
    const fallback =
        role && def.fallback?.roles.includes(role as UserRole)
            ? def.fallback
            : null;
    const berhakLangsung =
        Boolean(role) && def.roles.includes(role as UserRole);

    if (!berhakLangsung && !fallback) {
        return null;
    }

    if (target.id) {
        const params = new URLSearchParams({ [PARAM_ID]: target.id });

        if (fallback) {
            // Halaman Ringkasan tidak punya daftar yang bisa dicari; hanya tab
            // yang perlu diset agar seksi yang memuat entitas aktif.
            params.set(PARAM_TAB, fallback.tab);

            return {
                href: `${fallback.base}?${params.toString()}`,
                label: def.label,
            };
        }

        if (target.seksi) {
            params.set(PARAM_SEKSI_KEY, target.seksi);
        }

        return { href: `${def.base}?${params.toString()}`, label: def.label };
    }

    // Tujuan alternatif menuntut id untuk membuka drawer-nya; tanpa id tidak
    // ada yang bisa dibuka di sana.
    if (!target.nama || fallback) {
        return null;
    }

    const params = new URLSearchParams({ [PARAM_SEARCH]: target.nama });

    if (target.seksi) {
        params.set(PARAM_SEKSI_KEY, target.seksi);
    }

    return { href: `${def.base}?${params.toString()}`, label: def.label };
}
