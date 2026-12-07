---
scope: api/types
canonical-for: ["tipe TypeScript model untuk frontend"]
sources: ["app/Models/", "docs/DOMAIN_MODEL.md", "resources/js/types/statistik.ts"]
last-verified: 2026-11-26
max-lines: "450"
---

# Tipe TypeScript Model

> Antarmuka TypeScript untuk kenyamanan frontend. Bentuk runtime yang mengikat
> adalah model Eloquent; berkas ini cermin tipe, bukan sumber kebenaran.
> Entitas, relasi, dan enum basis data ada di `../DOMAIN_MODEL.md`.

Untuk kenyamanan frontend.

```typescript
interface User {
  id: string;
  nama: string;
  email: string;
  email_verified_at: string | null;
  role: 'super_admin' | 'admin_pusat' | 'admin_chapter' | 'petani';
  kontak: string | null;
  chapter_pasar_id: string | null;
  kelompok_tani: string | null;
  foto_url: string | null;
  created_at: string;
  updated_at: string;
  // Relations (when loaded)
  chapter_pasar?: ChapterPasar | null;
  lahan?: Lahan[];
  pesanan?: Pesanan[];
}

interface ChapterPasar {
  id: string;
  nama: string;
  foto_url: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  kecamatan?: Kecamatan[];
  user?: User[];
}

interface Kecamatan {
  id: string;
  chapter_pasar_id: string;
  nama: string;
  foto_url: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  chapter_pasar?: ChapterPasar;
  lahan?: Lahan[];
}

interface Lahan {
  id: string;
  nama_lahan: string | null;
  kecamatan_id: string;
  user_id: string;
  luas_lahan: number;
  kapasitas: number;
  status_lahan: 'aktif' | 'inaktif' | 'belum_verifikasi';
  created_at: string;
  updated_at: string;
  // Relations
  kecamatan?: Kecamatan;
  user?: User;
  penanaman?: Penanaman[];
  laporan_tanam?: LaporanTanam[];
  laporan_panen?: LaporanPanen[];
}

interface Bidang {
  id: string;
  nama_bidang: string;
  created_at: string;
  updated_at: string;
  // Relations
  sub_bidang?: SubBidang[];
}

interface SubBidang {
  id: string;
  bidang_id: string;
  nama_sub_bidang: string;
  created_at: string;
  updated_at: string;
  // Relations
  bidang?: Bidang;
  kategori_produk?: KategoriProduk[];
}

interface KategoriProduk {
  id: string;
  sub_bidang_id: string | null;   // nullOnDelete: boleh kosong bila sub bidang dihapus
  nama_kategori: string;
  created_at: string;
  updated_at?: string;
  // Computed (when aggregated)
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
  // Relations
  sub_bidang?: SubBidang;
  jenis_produk?: JenisProduk[];
}

interface JenisProduk {
  id: string;
  type: 'tanaman' | 'bibit_pohon';
  kategori_produk_id: string;
  nama_jenis: string;
  foto_url: string | null;
  durasi_panen_hari: number | null;      // wajib untuk type tanaman
  pola_panen: 'sekali_panen' | 'panen_berulang' | null;
  interval_panen_hari: number | null;
  jumlah_interval: number | null;
  metode_perbanyakan: 'bibit' | 'stek' | 'cangkok' | 'okulasi' | null;  // untuk type bibit_pohon
  created_at: string;
  updated_at?: string;
  // Computed
  total_siklus_aktif?: number;
  total_produk_katalog?: number;
  // Relations
  kategori_produk?: KategoriProduk;
  penanaman?: Penanaman[];
  bibit_pohon?: BibitPohon[];
  produk_katalog?: ProdukKatalog[];
}

interface BibitPohon {
  id: string;
  lahan_id: string;
  jenis_id: string;
  nama_jenis: string;            // denormalized from JenisProduk
  status: 'diajukan' | 'disetujui' | 'ditolak';
  umur_bulan: number;
  tinggi_bibit_cm: number;
  stok_bibit: number;
  created_at: string;
  updated_at: string;
  // Relations
  lahan?: Lahan;
  jenis_produk?: JenisProduk;
  laporan_bibit?: LaporanBibit[];
}

interface ProdukKatalog {
  id: string;
  jenis_id: string;
  kecamatan_id?: string | null;
  stok: number;
  harga: number;
  foto_url?: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  jenis_produk?: JenisProduk;
  kecamatan?: Kecamatan;
  detail_pesanan?: DetailPesanan[];
}

interface PanenTerdekat {
  tanggal: string;
  sisa_hari: number;
}

interface Pesanan {
  id: string;
  dibuat_oleh: string;
  total_harga: number;
  created_at: string;
  updated_at: string;
  // Relations
  pembuat?: User;
  detail_pesanan?: DetailPesanan[];
}

interface DetailPesanan {
  id: string;
  pesanan_id: string;
  produk_katalog_id: string;
  jumlah: number;
  harga_satuan: number;
  created_at: string;
  updated_at: string;
  // Relations
  pesanan?: Pesanan;
  produk_katalog?: ProdukKatalog;
}

interface Penanaman {
  id: string;
  lahan_id: string;
  jenis_id: string;
  nama_jenis: string;
  tanggal_tanam: string;
  status: 'diajukan' | 'disetujui' | 'ditolak';
  populasi: number;
  created_at: string;
  updated_at: string;
  // Computed
  progress_tanam?: number;
  // Relations
  lahan?: Lahan;
  jenis_produk?: JenisProduk;
  laporan_panen?: LaporanPanen[];
  laporan_tanam?: LaporanTanam[];
}

interface Pengajuan {
  id: string;
  user_id: string;
  disetujuiOleh: string | null;
  tipe_pengajuan: 'laporan_panen' | 'laporan_tanam' | 'laporan_bibit' | 'perubahan_data';
  status: 'diajukan' | 'disetujui' | 'ditolak';
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  user?: User;
  disetujui_oleh?: User | null;
  laporan_panen?: LaporanPanen | null;
  laporan_tanam?: LaporanTanam | null;
  laporan_bibit?: LaporanBibit | null;
  perubahan_data?: PerubahanData | null;
}

interface LaporanPanen {
  id: string;
  pengajuan_id: string | null;
  penanaman_id: string;
  lahan_id: string | null;
  tanggal_laporan: string;
  jumlah_panen: number;
  foto_url: string | null;
  catatan: string | null;
  sumber_pencatatan?: 'petani' | 'admin';
  dicatat_oleh?: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  pengajuan?: Pengajuan;
  penanaman?: Penanaman;
  lahan?: Lahan;
  dicatat_oleh_user?: User | null;
}

interface LaporanTanam {
  id: string;
  pengajuan_id: string | null;
  lahan_id: string;
  penanaman_id: string;
  tanggal_laporan: string;
  foto_url: string | null;
  catatan: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  pengajuan?: Pengajuan;
  lahan?: Lahan;
  penanaman?: Penanaman;
}

interface LaporanBibit {
  id: string;
  pengajuan_id: string | null;
  lahan_id: string;
  bibit_id: string;              // FK to bibit_pohon
  tanggal_laporan: string;
  foto_url: string | null;
  catatan: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  pengajuan?: Pengajuan;
  lahan?: Lahan;
  bibit_pohon?: BibitPohon;
}

interface PerubahanData {
  id: string;
  pengajuan_id: string;
  data_lama: Record<string, unknown>;
  data_baru: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Relations
  pengajuan?: Pengajuan;
}

// ---------------------------------------------------------------------------
// Tipe Halaman Dashboard (Hasil Panen)
// ---------------------------------------------------------------------------

interface HasilPanenItem {
  id: string;
  tanggal_laporan: string;
  jumlah_panen: number;
  sumber_pencatatan: 'petani' | 'admin';
  foto_url: string | null;
  catatan: string | null;
  created_at: string;
  status: 'disetujui';
  penanaman: {
    id: string;
    nama_jenis: string;
    tanggal_tanam: string;
    populasi: number;
    kategori_nama?: string;
  };
  lahan: {
    id: string;
    nama_lahan: string;
    kecamatan: string;
    chapter_pasar: string;
  };
  petani: {
    id: string;
    nama: string;
    kelompok_tani: string | null;
  };
  pencatat: {
    id: string;
    nama: string;
    role: string;
  } | null;
  verifikator: {
    id: string;
    nama: string;
    role: string;
  } | null;
}

interface HasilPanenStats {
  total_panen_kg: number;
  total_panen_ton: number;
  total_transaksi: number;
  total_petani_terlibat: number;
  komoditas_terbanyak: string;
}

interface PetaniCascadeOption {
  id: string;
  nama: string;
  lahan: Array<{
    id: string;
    nama_lahan: string;
    penanaman: Array<{
      id: string;
      nama_jenis: string;
      tanggal_tanam: string;
    }>;
  }>;
}

interface HasilPanenPageProps {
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
    search?: string;
    chapter_id?: string;
    kecamatan_id?: string;
    jenis_id?: string;
    sumber?: string;
    tanggal_mulai?: string;
    tanggal_selesai?: string;
    per_page?: number;
  };
  filterOptions: {
    chapter: Array<{ id: string; nama: string }>;
    kecamatan: Array<{ id: string; nama: string; chapter_pasar_id: string }>;
    jenis_produk: Array<{ id: string; nama_jenis: string }>;
  };
  masterData?: {
    petani: PetaniCascadeOption[];
  };
}

// ---------------------------------------------------------------------------
// Tipe Halaman Publik (Statistik)
// ---------------------------------------------------------------------------

interface RingkasanStatistik {
  luas_lahan_aktif_m2: number;       // potret terkini
  jumlah_petak_aktif: number;
  total_petani: number;              // potret terkini
  jumlah_kecamatan_petani: number;
}

interface ItemJenisProdukTeratas {
  peringkat: number;                 // 1..10
  jenis_id: string;
  nama_jenis: string;
  total_kg: number;
  persen: number;                    // 0..100, satu desimal koma di UI
}

interface JenisProdukTeratas {
  total_kg: number;                  // total panen bulan terpilih (semua jenis)
  lainnya_kg: number;
  items: ItemJenisProdukTeratas[];
}

interface StatistikFilters {
  tahun: number;
  bulan: number;
}

interface StatistikPageProps {
  ringkasan: RingkasanStatistik;
  jenisProdukTeratas: JenisProdukTeratas;
  filters: StatistikFilters;
  tahunTersedia: number[];           // menurun
}
```
