import type {
    UserRole,
    StatusPengajuan,
    StatusPenanaman,
    StatusStok,
    StatusLahan,
    TipePengajuan,
    TipeTanaman,
    TipeBibitPohon,
    PolaPanen,
    MetodePerbanyakan,
} from '@/constants';

export interface ChapterPasar {
    id: string;
    nama: string;
    foto_url?: string | null;
    created_at?: string;
    updated_at?: string;
    kecamatan?: Kecamatan[];
    user?: User[];
    total_kecamatan?: number;
    total_petani?: number;
    total_lahan?: number;
    admin_penanggung_jawab?: User | null;
    pending_count?: number;
    status?: string;
    status_label?: string;
    total_luas_lahan?: number;
    total_stok_ton?: number;
    pending_reports?: {
        id: string;
        petani_nama: string;
        tipe: string;
        tipe_label: string;
        jenis: string;
        created_at_formatted: string;
    }[];
}

export interface Kecamatan {
    id: string;
    chapter_pasar_id: string;
    nama: string;
    foto_url?: string | null;
    created_at?: string;
    updated_at?: string;
    chapter_pasar?: ChapterPasar;
    lahan?: Lahan[];
    /** Computed/appended attribute dari backend */
    total_luas_lahan?: number;
    total_luas_produktif?: number;
    total_stok?: number;
    total_lahan?: number;
    total_petani?: number;
    pending_count?: number;
    lahan_aktif_count?: number;
    lahan_inaktif_count?: number;
    status?: string;
    status_label?: string;
    pending_reports?: {
        id: string;
        petani_nama: string;
        tipe: string;
        tipe_label: string;
        jenis: string;
        created_at_formatted: string;
    }[];
}

export interface Lahan {
    id: string;
    kode?: string;
    nama_lahan?: string;
    kecamatan_id: string;
    user_id: string;
    luas_lahan: number;
    kapasitas?: number;
    populasi?: number;
    status_lahan?: StatusLahan;
    created_at?: string;
    updated_at?: string;
    kecamatan?: Kecamatan;
    user?: User;
    penanaman?: Penanaman[];
    produk?: Penanaman[];
    bibit_pohon?: BibitPohon[];
    laporan_bibit?: LaporanBibit[];
    menuju_panen?: string | null;
    menuju_panen_sisa_hari?: number | null;
    menuju_panen_jenis?: string | null;
    produksi_kg?: number;
    produksi_ton?: number;
    panen_terakhir?: string | null;
    siklus_aktif_count?: number;
    is_idle?: boolean;
    pending_count?: number;
    pending_reports?: {
        id: string;
        petani_nama: string;
        tipe: string;
        tipe_label: string;
        jenis: string;
        created_at_formatted: string;
    }[];
    siklus_aktif?: {
        id: string;
        jenis_id?: string;
        nama_jenis: string;
        tanggal_tanam: string;
        populasi?: number;
        progress_tanam?: number;
        countdown?: string;
    }[];
}

export interface Bidang {
    id: string;
    nama_bidang: string;
    created_at?: string;
    updated_at?: string;
    sub_bidang?: SubBidang[];
    total_sub_bidang?: number;
    total_kategori?: number;
    total_jenis?: number;
}

export interface SubBidang {
    id: string;
    bidang_id: string;
    nama_sub_bidang: string;
    created_at?: string;
    updated_at?: string;
    bidang?: Bidang;
    kategori_produk?: (KategoriProduk & { total_jenis?: number })[];
    total_kategori?: number;
    total_jenis?: number;
}

export interface KategoriProduk {
    id: string;
    sub_bidang_id?: string | null;
    nama_kategori: string;
    created_at?: string;
    updated_at?: string;
    sub_bidang?: SubBidang;
    jenis_produk?: JenisProduk[];
    jenis_produk_count?: number;
    total_jenis?: number;
    total_tanaman?: number;
    total_bibit?: number;
    total_siklus_aktif?: number;
    total_jenis_berproduksi?: number;
    total_produk_katalog?: number;
    rata_durasi_hari?: number | null;
    min_durasi_hari?: number | null;
    max_durasi_hari?: number | null;
}

/**
 * Kolom bersama semua baris `jenis_produk`. Relasi Eloquent ikut di sini agar
 * union di bawah hanya perlu mengurus kolom STI.
 */
interface JenisProdukRelasi {
    id: string;
    kategori_produk_id: string;
    nama_jenis: string;
    foto_url?: string | null;
    created_at?: string;
    updated_at?: string;
    kategori_produk?: KategoriProduk;
    penanaman?: Penanaman[];
    produk?: Penanaman[];
    total_siklus_aktif?: number;
    total_produk_katalog?: number;
    total_stok_katalog?: number;
}

/**
 * Jenis produk sebagai union terdiskriminasi pada kolom `type` (STI SRS v1.3).
 *
 * Kolom milik tipe lain tetap diserialisasi backend sebagai null, jadi di sini
 * pun dinyatakan null — bukan dihilangkan. Efeknya, membaca `durasi_panen_hari`
 * untuk baris bibit pohon akan ditolak compiler, bukan diam-diam jadi `~ Hari`.
 */
export type JenisProduk = JenisProdukRelasi &
    (
        | {
              type?: TipeTanaman;
              durasi_panen_hari?: number | null;
              pola_panen?: PolaPanen | null;
              interval_panen_hari?: number | null;
              jumlah_interval?: number | null;
              metode_perbanyakan?: null;
          }
        | {
              type: TipeBibitPohon;
              durasi_panen_hari?: null;
              pola_panen?: null;
              interval_panen_hari?: null;
              jumlah_interval?: null;
              metode_perbanyakan?: MetodePerbanyakan | null;
          }
    );

export interface Penanaman {
    id: string;
    lahan_id: string;
    jenis_id: string;
    nama_jenis: string;
    tanggal_tanam: string;
    populasi: number;
    status?: StatusPenanaman;
    created_at?: string;
    updated_at?: string;
    lahan?: Lahan;
    jenis_produk?: JenisProduk;
    laporan_panen?: LaporanPanen[];
    laporan_tanam?: LaporanTanam[];
    progress_tanam?: number;
    estimasi_panen?: string;
    estimasi_panen_compact?: string;
    sisa_hari?: number | null;
    tgl_panen_estimasi?: string;
    umur_hst?: string;
    pola_panen?: PolaPanen;
    status_stok?: StatusStok;
    stok_kuantitas?: string;
}

export type Produk = Penanaman;

/**
 * BibitPohon: produksi bibit pohon pada lahan (STI JenisProduk `bibit_pohon`).
 * `hitungProgress()` backend mengembalikan tinggi bibit dalam cm, bukan persen.
 */
export interface BibitPohon {
    id: string;
    lahan_id: string;
    jenis_id: string;
    nama_jenis: string;
    status?: StatusPenanaman;
    umur_bulan?: number;
    tinggi_bibit_cm?: number;
    stok_bibit?: number;
    created_at?: string;
    updated_at?: string;
    lahan?: Lahan;
    jenis_produk?: JenisProduk;
    laporan_bibit?: LaporanBibit[];
}

export interface ProdukKatalog {
    id: string;
    jenis_id: string;
    kecamatan_id?: string | null;
    stok: number;
    harga: number;
    foto_url?: string | null;
    created_at?: string;
    updated_at?: string;
    jenis_produk?: JenisProduk;
    kecamatan?: Kecamatan;
}

export interface PanenTerdekat {
    tanggal: string;
    sisa_hari: number;
}

export interface DetailPesanan {
    id: string;
    pesanan_id: string;
    produk_katalog_id: string;
    jumlah: number;
    harga_satuan: number;
    created_at?: string;
    updated_at?: string;
    produk_katalog?: ProdukKatalog;
}

export interface Pesanan {
    id: string;
    dibuat_oleh: string;
    total_harga: number;
    created_at: string;
    updated_at: string;
    pembuat?: User;
    detail_pesanan?: DetailPesanan[];
}

export interface Pengajuan {
    id: string;
    user_id: string;
    disetujuiOleh?: string | User | null;
    tipe_pengajuan: TipePengajuan;
    status: StatusPengajuan;
    resolved_at?: string | null;
    created_at?: string;
    updated_at?: string;
    user?: User;
    disetujui_oleh_user?: User;
    laporan_panen?: LaporanPanen;
    laporan_tanam?: LaporanTanam;
    laporan_bibit?: LaporanBibit;
    perubahan_data?: PerubahanData;
}

export interface LaporanPanen {
    id: string;
    pengajuan_id: string;
    lahan_id: string;
    penanaman_id?: string;
    tanggal_laporan: string;
    jumlah_panen: number;
    foto_url?: string | null;
    catatan?: string | null;
    sumber_pencatatan?: 'petani' | 'admin';
    dicatat_oleh?: string | null;
    created_at?: string;
    updated_at?: string;
    pengajuan?: Pengajuan;
    penanaman?: Penanaman;
    lahan?: Lahan;
    produk?: Penanaman;
    dicatat_oleh_user?: User | null;
}

export interface LaporanTanam {
    id: string;
    pengajuan_id: string;
    lahan_id: string;
    penanaman_id?: string;
    tanggal_laporan: string;
    foto_url?: string | null;
    catatan?: string | null;
    created_at?: string;
    updated_at?: string;
    pengajuan?: Pengajuan;
    lahan?: Lahan;
    penanaman?: Penanaman;
}

export interface LaporanBibit {
    id: string;
    pengajuan_id: string;
    lahan_id: string;
    bibit_id: string;
    tanggal_laporan: string;
    foto_url?: string | null;
    catatan?: string | null;
    created_at?: string;
    updated_at?: string;
    pengajuan?: Pengajuan;
    lahan?: Lahan;
    bibit_pohon?: BibitPohon;
}

export interface PerubahanData {
    id: string;
    pengajuan_id: string;
    data_lama: Record<string, unknown>;
    data_baru: Record<string, unknown>;
    created_at?: string;
    updated_at?: string;
}

export interface User {
    id: string;
    nama?: string;
    email: string;
    role?: UserRole | string;
    kontak?: string | null;
    chapter_pasar_id?: string | null;
    chapter_pasar?: ChapterPasar;
    kelompok_tani?: string | null;
    status_verifikasi?: 'Aktif' | 'Belum Verifikasi' | 'Ditolak' | string;
    foto_url?: string | null;
    email_verified_at?: string | null;
    two_factor_enabled?: boolean;
    created_at?: string;
    updated_at?: string;
    [key: string]: unknown;
}

export interface DashboardStats {
    chapter_nama?: string;
    total_chapter?: number;
    total_kecamatan?: number;
    total_petani_aktif: number;
    total_pengajuan_pending?: number;
    total_lahan?: number;
    total_luas_lahan?: number;
    stok_tersedia_ton: number;
    total_lahan_count?: number;
    total_luas_area_m2?: number;
    lahan_menunggu_verifikasi?: number;
    total_jenis?: number;
    total_kategori?: number;
    rata_durasi_hari?: number;
}

export interface NotificationItem {
    id: string;
    title: string;
    description: string;
    time_ago: string;
    is_unread: boolean;
    pengajuan_id?: string;
    type:
        | 'laporan_panen'
        | 'laporan_tanam'
        | 'laporan_bibit'
        | 'perubahan_data'
        | 'info';
    petani_id?: string;
    petani_nama?: string;
    lokasi?: string;
    chapter_pasar_id?: string | null;
    chapter_nama?: string | null;
    jenis_id?: string | null;
    jenis_nama?: string | null;
    detail_info?: string | null;
    created_at_formatted?: string;
}

export interface ReadyStockItem {
    id: string;
    jenis_id?: string | null;
    jenis: string;
    chapter_id?: string | null;
    chapter_nama: string;
    kecamatan_id?: string | null;
    kecamatan_nama: string;
    volume: string;
    populasi?: number;
    progres?: number;
}

export interface UpcomingHarvest {
    id: string;
    jenis_id?: string | null;
    jenis: string;
    chapter_id?: string | null;
    chapter_nama: string;
    kecamatan_id?: string | null;
    kecamatan_nama: string;
    hari_lagi: number;
    tanggal_estimasi: string;
    estimasi_volume: string;
    progres: number;
}

export interface SupplyComposition {
    jenis: string;
    persentase: number;
    volume: string;
    color: string;
}

export interface HasilPanenItem {
    id: string;
    pengajuan_id: string | null;
    penanaman_id: string;
    lahan_id: string | null;
    tanggal_laporan: string;
    tanggal_laporan_raw?: string | null;
    jumlah_panen: number;
    foto_url: string | null;
    catatan: string | null;
    sumber_pencatatan: 'petani' | 'admin';
    sumber_pencatatan_label: string;
    created_at: string;
    status: 'diajukan' | 'disetujui' | 'ditolak';
    status_label: string;
    petani: {
        id: string;
        nama: string;
        email: string;
        kontak: string | null;
        kelompok_tani: string | null;
    } | null;
    jenis_produk: {
        id: string;
        nama_jenis: string;
        kategori: string | null;
    } | null;
    lahan: {
        id: string;
        nama_lahan: string;
        luas_lahan: number;
        kecamatan: string;
        chapter_pasar: string;
    } | null;
    penanaman: {
        id: string;
        tanggal_tanam: string;
        populasi: number;
    } | null;
    verifikator: {
        id: string;
        nama: string;
        resolved_at: string | null;
    } | null;
    dicatat_oleh_user: {
        id: string;
        nama: string;
    } | null;
}

export interface HasilPanenStats {
    total_panen_kg: number;
    total_panen_ton: number;
    total_laporan: number;
    total_disetujui: number;
    total_menunggu: number;
    total_ditolak: number;
    rasio_persetujuan: number | null;
    komoditas_terbanyak: {
        nama: string;
        total_kg: number;
    } | null;
}

export interface PetaniCascadeOption {
    id: string;
    nama: string;
    kelompok_tani: string | null;
    lahans: Array<{
        id: string;
        nama_lahan: string;
        kecamatan?: string;
        penanaman: Array<{
            id: string;
            nama_jenis: string;
            tanggal_tanam: string;
        }>;
    }>;
}

export interface HasilPanenPageProps {
    hasilPanen: {
        data: HasilPanenItem[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    stats: HasilPanenStats;
    filters: {
        status?: string;
        sumber_pencatatan?: string;
        chapter_id?: string;
        kecamatan_id?: string;
        jenis_id?: string;
        tanggal_mulai?: string;
        tanggal_selesai?: string;
        q?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
    chapters: ChapterPasar[];
    kecamatans: Kecamatan[];
    jenisProduks: JenisProduk[];
    petanis: PetaniCascadeOption[];
}

export interface BibitPohonStats {
    total_stok_bibit: number;
    bibit_disetujui: number;
    diajukan: number;
    tinggi_rata_rata_cm: number;
}

export interface BibitPohonPageProps {
    bibitPohons: {
        data: BibitPohon[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links?: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    lahans: Lahan[];
    jenisProduks: JenisProduk[];
    stats: BibitPohonStats;
    filters: {
        tab?: string | null;
        search?: string | null;
        sort?: string | null;
    };
}
