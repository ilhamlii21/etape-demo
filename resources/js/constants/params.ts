/**
 * Nilai parameter URL (kamus kosakata bab 16).
 *
 * Hanya nilai yang **bukan label antarmuka** yang dikonstankan di sini. Nilai
 * tab sengaja tidak didaftarkan: kamus bab 16 menetapkan nilai tab memakai
 * label antarmuka apa adanya, sehingga string yang sama sudah menjadi satu
 * sumber dan tidak punya salinan kedua untuk melenceng.
 */
export const PARAM_FOCUS = {
    /** Sorot baris tabel dan tombol Ubah setelah halaman terbuka. */
    UBAH: 'ubah',
} as const;

/** Kunci parameter tautan langsung ke satu baris (kamus bab 16). */
export const PARAM_ID = 'id';

/** Kunci parameter kata kunci pencarian (kamus bab 16). */
export const PARAM_SEARCH = 'search';

/** Kunci parameter tab aktif (kamus bab 16). */
export const PARAM_TAB = 'tab';

/** Kunci parameter seksi konten; nilainya ada di `PARAM_SEKSI` (kamus bab 16). */
export const PARAM_SEKSI_KEY = 'seksi';

/**
 * Kunci parameter nomor halaman daftar.
 *
 * Tanpa ini, halaman aktif tabel hanya hidup di state komponen dan hilang saat
 * halaman dimuat ulang — deep-link ke baris di halaman ketiga akan mendarat di
 * halaman pertama (DESIGN.md bab 3.B).
 */
export const PARAM_PAGE = 'page';

/** Kunci parameter urutan baris (kamus bab 16). */
export const PARAM_SORT = 'sort';

/**
 * Kunci parameter pilihan tampilan daftar katalog.
 *
 * Aksesori tampilan (kisi atau daftar padat) ikut hidup di URL supaya pilihan
 * pengunjung bertahan saat halaman dimuat ulang atau dibagikan.
 */
export const PARAM_VIEW = 'view';

/** Kunci parameter jumlah baris per halaman daftar. */
export const PARAM_PER_PAGE = 'per_page';

/** Kunci parameter filter tahun statistik publik (kamus bab 16). */
export const PARAM_TAHUN = 'tahun';

/** Kunci parameter filter bulan statistik publik (kamus bab 16). */
export const PARAM_BULAN = 'bulan';

export type ParamFocus = (typeof PARAM_FOCUS)[keyof typeof PARAM_FOCUS];

/**
 * Nilai parameter `seksi` (kamus bab 16): tab seksi berbasis huruf kecil.
 *
 * Dipakai halaman yang punya dua sumbu tab sekaligus — seksi konten dan tab
 * status. Keduanya tidak boleh berbagi kunci `tab`.
 */
export const PARAM_SEKSI = {
    TANAMAN: 'tanaman',
    BIBIT: 'bibit',
} as const;

export type ParamSeksi = (typeof PARAM_SEKSI)[keyof typeof PARAM_SEKSI];

/**
 * Nilai `tab` Ringkasan Petani Mitra (kamus bab 16).
 *
 * Dipakai saat entitas yang tidak punya halaman sendiri diarahkan ke seksi
 * Ringkasan yang memuatnya — lihat `fallback` pada registri tautan entitas.
 */
export const TAB_RINGKASAN_PETANI = {
    SIKLUS: 'siklus',
    LAHAN: 'lahan',
    PENGAJUAN: 'pengajuan',
} as const;

export type TabRingkasanPetani =
    (typeof TAB_RINGKASAN_PETANI)[keyof typeof TAB_RINGKASAN_PETANI];
