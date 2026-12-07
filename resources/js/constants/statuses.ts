/**
 * Definisi Status & Tipe Pengajuan Resmi ETAPE BMS (AGENTS.md & SRS v1.3)
 */
export const STATUS_PENGAJUAN = {
    DIAJUKAN: 'diajukan',
    DISETUJUI: 'disetujui',
    DITOLAK: 'ditolak',
} as const;

export type StatusPengajuan =
    (typeof STATUS_PENGAJUAN)[keyof typeof STATUS_PENGAJUAN];

export const STATUS_STOK = {
    TERSEDIA: 'Tersedia',
    MENUNGGU_PANEN: 'Menunggu Panen',
    HABIS: 'Habis',
} as const;

export type StatusStok = (typeof STATUS_STOK)[keyof typeof STATUS_STOK];

export const STATUS_LAHAN = {
    AKTIF: 'aktif',
    INAKTIF: 'inaktif',
    BELUM_VERIFIKASI: 'belum_verifikasi',
} as const;

export type StatusLahan = (typeof STATUS_LAHAN)[keyof typeof STATUS_LAHAN];

export const TIPE_PENGAJUAN = {
    LAPORAN_PANEN: 'laporan_panen',
    LAPORAN_TANAM: 'laporan_tanam',
    LAPORAN_BIBIT: 'laporan_bibit',
    PERUBAHAN_DATA: 'perubahan_data',
} as const;

export type TipePengajuan =
    (typeof TIPE_PENGAJUAN)[keyof typeof TIPE_PENGAJUAN];

/** Status produksi (Penanaman / BibitPohon) — berbeda dari StatusPengajuan. */
export const STATUS_PENANAMAN = {
    DIAJUKAN: 'diajukan',
    DISETUJUI: 'disetujui',
    DITOLAK: 'ditolak',
} as const;

export type StatusPenanaman =
    (typeof STATUS_PENANAMAN)[keyof typeof STATUS_PENANAMAN];

/** Klasifikasi STI JenisProduk (SRS v1.3): tanaman vs bibit pohon. */
export const TIPE_JENIS_PRODUK = {
    TANAMAN: 'tanaman',
    BIBIT_POHON: 'bibit_pohon',
} as const;

export type TipeJenisProduk =
    (typeof TIPE_JENIS_PRODUK)[keyof typeof TIPE_JENIS_PRODUK];

/** Literal per tipe, dipakai saat union terdiskriminasi butuh nilai tunggal. */
export type TipeTanaman = typeof TIPE_JENIS_PRODUK.TANAMAN;
export type TipeBibitPohon = typeof TIPE_JENIS_PRODUK.BIBIT_POHON;

export const POLA_PANEN = {
    SEKALI_PANEN: 'sekali_panen',
    PANEN_BERULANG: 'panen_berulang',
} as const;

export type PolaPanen = (typeof POLA_PANEN)[keyof typeof POLA_PANEN];

export const METODE_PERBANYAKAN = {
    BIBIT: 'bibit',
    STEK: 'stek',
    CANGKOK: 'cangkok',
    OKULASI: 'okulasi',
} as const;

export type MetodePerbanyakan =
    (typeof METODE_PERBANYAKAN)[keyof typeof METODE_PERBANYAKAN];

/** Label tampilan Bahasa Indonesia (kamus baku DESIGN.md bab 8). */
export const LABEL_TIPE_JENIS_PRODUK: Record<TipeJenisProduk, string> = {
    [TIPE_JENIS_PRODUK.TANAMAN]: 'Tanaman',
    [TIPE_JENIS_PRODUK.BIBIT_POHON]: 'Bibit Pohon',
};

/**
 * Kelas warna badge untuk tipe Jenis Produk (Tanaman vs Bibit Pohon).
 * Palet organik berdaya kroma rendah (subtle & restrained, tanpa warna neon menusuk).
 */
export function kelasBadgeTipeJenisProduk(
    tipe?: TipeJenisProduk | string,
): string {
    if (tipe === TIPE_JENIS_PRODUK.BIBIT_POHON) {
        return 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300';
    }

    return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300';
}

export const LABEL_POLA_PANEN: Record<PolaPanen, string> = {
    [POLA_PANEN.SEKALI_PANEN]: 'Sekali Panen',
    [POLA_PANEN.PANEN_BERULANG]: 'Panen Berulang',
};

/** Label status lahan (kamus bab 5.4). `Nonaktif` dilarang, pakai `Inaktif`. */
export const LABEL_STATUS_LAHAN: Record<StatusLahan, string> = {
    [STATUS_LAHAN.AKTIF]: 'Aktif',
    [STATUS_LAHAN.INAKTIF]: 'Inaktif',
    [STATUS_LAHAN.BELUM_VERIFIKASI]: 'Belum Verifikasi',
};

export function labelStatusLahan(status?: string | null): string {
    return (
        (status && LABEL_STATUS_LAHAN[status as StatusLahan]) ||
        'Belum Verifikasi'
    );
}

/**
 * Kelas warna badge status lahan sesuai kuadran semantik tema (DESIGN.md bab 7).
 */
export function kelasBadgeStatusLahan(status?: string | null): string {
    if (status === STATUS_LAHAN.AKTIF) {
        return 'border-status-success-border bg-status-success text-status-success-foreground';
    }

    if (status === STATUS_LAHAN.BELUM_VERIFIKASI) {
        return 'border-status-warning-border bg-status-warning text-status-warning-foreground';
    }

    return 'border-status-neutral-border bg-status-neutral text-status-neutral-foreground';
}

/**
 * Kelas warna badge status stok sesuai kuadran semantik tema (DESIGN.md bab 7).
 * `Habis` memakai kuadran bahaya, bukan peringatan.
 */
export function kelasBadgeStatusStok(stok: number): string {
    return stok > 0
        ? 'border-status-success-border bg-status-success text-status-success-foreground'
        : 'border-status-danger-border bg-status-danger text-status-danger-foreground';
}

/** Kelas titik indikator di dalam badge status stok. */
export function kelasTitikStatusStok(stok: number): string {
    return stok > 0
        ? 'bg-status-success-foreground'
        : 'bg-status-danger-foreground';
}

export const LABEL_METODE_PERBANYAKAN: Record<MetodePerbanyakan, string> = {
    [METODE_PERBANYAKAN.BIBIT]: 'Bibit',
    [METODE_PERBANYAKAN.STEK]: 'Stek',
    [METODE_PERBANYAKAN.CANGKOK]: 'Cangkok',
    [METODE_PERBANYAKAN.OKULASI]: 'Okulasi',
};

/**
 * Label status bibit pohon. Bibit memakai `STATUS_PENANAMAN` yang sama dengan
 * penanaman (kamus bab 5.2): `status` di sini adalah status verifikasi, bukan
 * status stok. Kesiapan tanam diwakili badge `Tersedia` pada kartu metrik.
 */
export const LABEL_STATUS_BIBIT: Record<StatusPenanaman, string> = {
    [STATUS_PENANAMAN.DIAJUKAN]: 'Diajukan',
    [STATUS_PENANAMAN.DISETUJUI]: 'Disetujui',
    [STATUS_PENANAMAN.DITOLAK]: 'Ditolak',
};

export function labelStatusBibit(status?: string | null): string {
    return (
        (status && LABEL_STATUS_BIBIT[status as StatusPenanaman]) || 'Diajukan'
    );
}

/** Varian warna `Badge` untuk status verifikasi. */
export type VarianBadge = 'success' | 'warning' | 'danger';

/**
 * Warna badge status verifikasi.
 *
 * `STATUS_PENGAJUAN` dan `STATUS_PENANAMAN` memakai nilai teks yang sama
 * (`diajukan`, `disetujui`, `ditolak`), jadi satu pemetaan cukup. Disimpan di
 * sini agar kelas Tailwind status tidak disalin ulang di setiap komponen
 * (kamus bab 5.1, 5.2, dan 7).
 */
export function varianBadgeStatusVerifikasi(
    status?: string | null,
): VarianBadge {
    if (status === STATUS_PENGAJUAN.DISETUJUI) {
        return 'success';
    }

    if (status === STATUS_PENGAJUAN.DITOLAK) {
        return 'danger';
    }

    return 'warning';
}

/** Label status pengajuan (kamus bab 5.1). */
export const LABEL_STATUS_PENGAJUAN: Record<StatusPengajuan, string> = {
    [STATUS_PENGAJUAN.DIAJUKAN]: 'Diajukan',
    [STATUS_PENGAJUAN.DISETUJUI]: 'Disetujui',
    [STATUS_PENGAJUAN.DITOLAK]: 'Ditolak',
};

export function labelStatusPengajuan(status?: string | null): string {
    return (
        (status && LABEL_STATUS_PENGAJUAN[status as StatusPengajuan]) ||
        'Diajukan'
    );
}
