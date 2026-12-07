/**
 * Peta Rute Navigasi Terpusat ETAPE BMS (routes/web.php)
 */
export const APP_ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    KATALOG: '/katalog',
    STATISTIK: '/statistik',
    SIGAOKMAS: '/sigaokmas',

    // Dashboard Internal
    DASHBOARD: '/dashboard',
    DASHBOARD_GLOBAL_SEARCH: '/dashboard/global-search',
    DASHBOARD_SIKLUS_TANAM: '/dashboard/siklus-tanam',
    DASHBOARD_SIKLUS_TANAM_TERSEDIA: '/dashboard/siklus-tanam?tab=Tersedia',
    DASHBOARD_BIBIT_POHON: '/dashboard/bibit-pohon',
    DASHBOARD_BIBIT_POHON_EXPORT: '/dashboard/bibit-pohon/export',
    DASHBOARD_HASIL_PANEN: '/dashboard/hasil-panen',
    DASHBOARD_CHAPTER_PASAR: '/dashboard/chapter-pasar',
    DASHBOARD_KECAMATAN: '/dashboard/kecamatan',
    /**
     * Empat tingkat klasifikasi SRS v1.3 (Bidang -> Sub Bidang -> Kategori
     * Produk -> Jenis Produk), seluruhnya bersarang di bawah `/dashboard/`.
     */
    DASHBOARD_JENIS_PRODUK: '/dashboard/jenis-produk',
    DASHBOARD_BIDANG: '/dashboard/bidang',
    DASHBOARD_SUB_BIDANG: '/dashboard/sub-bidang',
    DASHBOARD_KATEGORI_PRODUK: '/dashboard/kategori-produk',
    DASHBOARD_LAHAN: '/dashboard/lahan',
    DASHBOARD_PETANI: '/dashboard/petani',
    DASHBOARD_PELAPORAN: '/dashboard/pelaporan',
    DASHBOARD_PRODUK_KATALOG: '/dashboard/produk-katalog',
    DASHBOARD_PESANAN: '/dashboard/pesanan',
    DASHBOARD_ADMIN: '/dashboard/admin',

    // Pengaturan
    SETTINGS: '/settings',
    SETTINGS_PROFILE: '/settings/profile',
    SETTINGS_APPEARANCE: '/settings/appearance',
    SETTINGS_SECURITY: '/settings/security',
} as const;

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];
