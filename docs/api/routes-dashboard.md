---
scope: api/routes-dashboard
canonical-for: ["halaman dashboard", "prop per halaman dashboard", "global-search endpoint"]
sources: ["routes/web.php", "app/Http/Controllers/DashboardController.php", "app/Http/Controllers/GlobalSearchController.php", "app/Http/Controllers/HasilPanenController.php", "app/Http/Controllers/BibitPohonController.php"]
last-verified: 2026-11-13
max-lines: "580"
---

# Rute Dashboard & Prop Halaman

> Semua halaman dashboard butuh middleware `auth` + `verified`. Middleware peran tambahan dicatat per rute. Semua mengembalikan halaman Inertia (kecuali `global-search`).

---

## `GET /dashboard` — Dashboard Utama (Berbasis Peran)

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard` |
| **Middleware** | `auth`, `verified` |
| **Controller** | `DashboardController@index` |

Backend merender **halaman Inertia berbeda** per peran:

| Peran | Halaman Inertia | Prop |
|------|-------------|-------|
| `super_admin` | `dashboard/SuperAdminDashboard` | `stats`, `products`, `notifications`, `master` (dengan `admins`) |
| `admin_pusat` | `dashboard/AdminPusatDashboard` | `stats`, `products`, `notifications`, `master` (tanpa `admins`) |
| `admin_chapter` | `dashboard/AdminChapterDashboard` | *(tanpa prop tambahan)* |
| `petani` | `dashboard/PetaniDashboard` | *(tanpa prop tambahan)* |

### Prop Dashboard Super Admin / Admin Pusat

```typescript
{
  stats: {
    total_petani_aktif: number;
    petani_trend: string;             // mis. "+5.2% vs yesterday"
    stok_tersedia_ton: number;
    stok_trend: string;
    permintaan_horeca_ton: number;
    horeca_trend: string;
    rata_rata_harga_per_kg: number;
    harga_trend: string;
  };
  products: ProductTableRow[];
  notifications: Notification[];
  master: MasterData;
}
```

### Bentuk `ProductTableRow`

```typescript
interface ProductTableRow {
  id: string;
  lahan_id: string;
  jenis_id: string;
  nama_jenis: string;
  nama_produk: string;          // alias untuk nama_jenis (kompat UI)
  jenis_produk_id: string;      // alias untuk jenis_id (kompat UI)
  tanggal_tanam: string;        // date
  populasi: number;
  created_at: string;           // "dd MMM YYYY"
  updated_at: string;           // "dd MMM YYYY"
  progress_tanam: number;       // 0-100
  status_stok: 'Tersedia' | 'Menunggu Panen';
  stok_kuantitas: string;       // mis. "1.5 Ton" atau "500 Kg"
  lahan: {
    id: string;
    luas_lahan: number;
    user: { id: string; nama: string; email: string } | null;
    kecamatan: {
      id: string;
      nama: string;
      chapter_pasar: { id: string; nama: string } | null;
    } | null;
  } | null;
  jenis_produk: {
    id: string;
    nama_jenis: string;
    durasi_panen_hari: number;
    kategori_produk: { id: string; nama_kategori: string } | null;
  } | null;
}
```

---

## `GET /dashboard/global-search` — Pencarian Global (JSON)

Satu-satunya endpoint JSON (bukan halaman Inertia).

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.global-search` |
| **Middleware** | `auth`, `verified`, `throttle:60,1` |
| **Controller** | `GlobalSearchController@search` |
| **Query Param** | `q: string` — kata kunci pencarian lintas entitas |

Mengembalikan `JsonResponse` dari `App\Services\GlobalSearchService`. Mendukung 9 kategori entitas (`Jenis Produk`, `Lahan`, `Siklus Tanam`, `Katalog Produk`, `Petani Mitra`, `Chapter Pasar & Kecamatan`, `Pusat Pelaporan`, `Manajemen Admin`, dan `Pesanan`). Hasil **dibatasi peran pemanggil**: entitas taksonomi hanya untuk SuperAdmin & AdminPusat; kategori `Pesanan` hanya untuk SuperAdmin, AdminPusat, dan AdminChapter (`role:super_admin,admin_pusat,admin_chapter`), sedangkan peran `petani` tidak menerima kategori `Pesanan`. URL item berparameter `id` otoritatif tanpa `search=` (misal `/dashboard/pesanan?id={id}`).

---

## `GET /dashboard/chapter-pasar` — Manajemen Chapter Pasar

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.chapter-pasar` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat` |
| **Halaman Inertia** | `dashboard/ChapterPasarPage` |

### Prop Halaman

```typescript
{
  chapters: {
    id: string;
    nama: string;
    total_kecamatan: number;
    total_petani: number;
    kecamatan: Kecamatan[];
    admin_penanggung_jawab: { id: string; nama: string; email: string } | null;
    created_at: string;        // "dd MMM YYYY"
  }[];
  kecamatans: Kecamatan[];
  admins: User[];              // admin_pusat + admin_chapter
}
```

---

## `GET /dashboard/kecamatan` — Manajemen Kecamatan

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.kecamatan` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat` |
| **Halaman Inertia** | `dashboard/KecamatanPage` |

### Prop Halaman

```typescript
{
  chapters: ChapterPasar[];    // dengan kecamatan[]
  kecamatans: {
    id: string;
    chapter_pasar_id: string;
    nama: string;
    chapter_pasar: ChapterPasar;
    total_luas_lahan: number;  // dalam hektare (min default 5)
    total_stok: number;        // dalam ton (min default 12)
  }[];
}
```

---

## `GET /dashboard/jenis-produk` — Manajemen Jenis Produk

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `jenis-produk.index` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat` |
| **Halaman Inertia** | `dashboard/JenisProdukPage` |

### Prop Halaman

```typescript
{
  jenisProduk: {
    id: string;
    kategori_produk_id: string;
    nama_jenis: string;
    type: 'tanaman' | 'bibit_pohon';
    durasi_panen_hari: number | null;
    pola_panen: 'sekali_panen' | 'panen_berulang' | null;
    interval_panen_hari: number | null;
    jumlah_interval: number | null;
    metode_perbanyakan: string | null;
    total_siklus_aktif: number;
    created_at: string;
    kategori_produk: KategoriProduk;  // dengan subBidang
  }[];
  kategoriProduks: KategoriProduk[];  // dengan subBidang
  bidangs: Bidang[];                  // dengan subBidang
  stats: {
    total_jenis: number;
    total_kategori: number;
    rata_durasi_hari: number;
  };
}
```

---

## `GET /dashboard/lahan` — Manajemen Lahan

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.lahan` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| **Halaman Inertia** | `dashboard/LahanPage` |

### Prop Halaman

```typescript
{
  lahans: {
    id: string;
    kecamatan_id: string;
    user_id: string;
    luas_lahan: number;
    created_at: string;
    kecamatan: Kecamatan;
    user: User;
  }[];
  kecamatans: Kecamatan[];
  petanis: User[];
}
```

---

## `GET /dashboard/petani` — Manajemen Petani Mitra

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.petani` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| **Halaman Inertia** | `dashboard/PetaniPage` |

### Lingkup Data

Untuk `admin_chapter`, prop `petanis` dibatasi ke petani yang `chapter_pasar_id`-nya sama dengan chapter admin, **ditambah** petani yang `chapter_pasar_id`-nya `NULL`: petani tanpa chapter bukan milik chapter lain, dan namanya muncul sebagai tautan dari drawer lahan. Petani chapter lain tidak ikut. Prop `chapters` hanya berisi chapter admin itu sendiri.

### Prop Halaman

```typescript
{
  petanis: {
    id: string;
    nama: string;
    email: string;
    kontak: string | null;
    chapter_pasar_id: string | null;
    chapter_pasar: ChapterPasar | null;
    created_at: string;
  }[];
  chapters: ChapterPasar[];
}
```

---

## `GET /dashboard/admin` — Manajemen Akun Admin

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.admin` |
| **Middleware** | `auth`, `verified`, `role:super_admin` |
| **Halaman Inertia** | `dashboard/ManajemenAdminPage` |

### Prop Halaman

```typescript
{
  admins: {
    id: string;
    nama: string;
    email: string;
    role: 'super_admin' | 'admin_pusat' | 'admin_chapter';
    kontak: string | null;
    chapter_pasar_id: string | null;
    chapter_pasar: ChapterPasar | null;
    created_at: string;
  }[];
  chapters: ChapterPasar[];
}
```

---

## `GET /dashboard/siklus-tanam` — Ikhtisar Siklus Tanam

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.siklus-tanam` |
| **Middleware** | `auth`, `verified` |
| **Halaman Inertia** | `dashboard/SiklusTanamPage` |

### Prop Halaman

```typescript
{
  produk: {
    id: string;
    lahan_id: string;
    jenis_id: string;
    nama_jenis: string;
    nama_produk: string;           // alias untuk nama_jenis (kompat UI)
    jenis_produk_id: string;       // alias untuk jenis_id (kompat UI)
    tanggal_tanam: string;         // "dd MMM YYYY"
    populasi: number;
    progress_tanam: number;        // 0-100
    status_stok: 'Tersedia' | 'Menunggu Panen';
    estimasi_panen: string;        // "Siap Panen" | "H-3 Panen" | "45 Hari Lagi"
    lahan: Lahan;                  // dengan user, kecamatan
    jenis_produk: JenisProduk;     // dengan kategoriProduk
  }[];
  lahans: Lahan[];                 // dengan user, kecamatan
  jenisProduks: JenisProduk[];     // dengan kategoriProduk
  stats: {
    total_siklus: number;
    siap_panen: number;
    fase_tanam: number;
    total_populasi: number;
  };
}
```

Halaman ini murni menyajikan siklus penanaman tanaman (hortikultura & pangan). Parameter mundur `seksi=bibit` otomatis dialihkan (`302 Redirect`) ke `dashboard.bibit-pohon`. Tab status: `Semua`, `Tersedia`, `Menunggu Panen`. Urutan baris memakai `sort`.

---

## `GET /dashboard/bibit-pohon` — Data Bibit Pohon

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.bibit-pohon` |
| **Middleware** | `auth`, `verified` |
| **Halaman Inertia** | `dashboard/BibitPohonPage` |

### Prop Halaman

```typescript
{
  bibitPohons: PaginatedData<BibitPohon>; // dengan lahan.user, lahan.kecamatan.chapterPasar, jenisProduk, laporanBibit
  lahans: Lahan[];                        // opsi dropdown lahan aktif
  jenisProduks: JenisProduk[];            // jenis produk bertipe bibit_pohon
  stats: {
    total_stok_bibit: number;
    bibit_disetujui: number;              // record status = disetujui
    diajukan: number;                     // record status = diajukan
    tinggi_rata_rata_cm: number;          // rata-rata tinggi bibit aktif
  };
  filters: {
    tab?: string;                         // 'Semua' | 'Disetujui' | 'Diajukan' | 'Ditolak'
    search?: string;
    sort?: string;                        // 'nama_asc' | 'tinggi_desc' | 'umur_desc' | 'stok_desc' | 'stok_asc'
  };
}
```

Mendukung paginasi server-side (`per_page: 12`), penyaringan tab status, pencarian multi-kolom, dan fail-closed scoping per peran (Petani: lahan sendiri, Admin Chapter: chapter sendiri, Admin Pusat/Super Admin: se-kabupaten).

---

## `GET /dashboard/bibit-pohon/export` — Ekspor CSV Bibit Pohon

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.bibit-pohon.export` |
| **Middleware** | `auth`, `verified` |
| **Respons** | `StreamedResponse` (file `.csv` dengan UTF-8 BOM) |

Ekspor data CSV khusus untuk admin (`super_admin`, `admin_pusat`, `admin_chapter`). Petani dilarang mengakses (HTTP 403). Dilengkapi sanitasi formula injection (`'`, `=`) pada setiap sel teks.

---

## `GET /dashboard/pelaporan` — Pusat Pelaporan / Verifikasi

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.pelaporan` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| **Halaman Inertia** | `dashboard/PusatPelaporanPage` |

### Prop Halaman

```typescript
{
  pengajuan: {
    id: string;
    user_id: string;
    disetujuiOleh: User | null;
    tipe_pengajuan: 'laporan_panen' | 'laporan_tanam' | 'laporan_bibit' | 'perubahan_data';
    status: 'diajukan' | 'disetujui' | 'ditolak';
    resolved_at: string | null;     // "dd MMM YYYY, HH:mm" atau null
    created_at: string;             // "dd MMM YYYY, HH:mm"
    user: User;                     // dengan chapterPasar
    disetujui_oleh_user: User | null;
    laporan_panen: LaporanPanen | null;  // dengan penanaman.jenisProduk, lahan.kecamatan
    laporan_tanam: LaporanTanam | null;  // dengan penanaman.jenisProduk, lahan.kecamatan
    laporan_bibit: LaporanBibit | null;  // dengan bibitPohon, lahan.kecamatan
    perubahan_data: PerubahanData | null;
  }[];
}
```

---

## `GET /dashboard/produk-katalog` — Manajemen Produk Katalog

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.produk-katalog` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| **Controller** | `DashboardController@produkKatalog` |
| **Halaman Inertia** | `dashboard/ProdukKatalogPage` |

`admin_chapter` hanya melihat produk katalog pada chapter-nya (melalui `kecamatan.chapter_pasar_id` atau `jenisProduk.penanaman.lahan.kecamatan.chapter_pasar_id`).

### Prop Halaman

```typescript
{
  katalog: {
    id: string;
    jenis_id: string;
    kecamatan_id: string | null;
    stok: number;
    harga: number;
    created_at: string;         // "dd MMM YYYY"
    updated_at: string;         // "dd MMM YYYY"
    jenis_produk: JenisProduk;  // dengan kategoriProduk.subBidang.bidang
    kecamatan: Kecamatan | null; // dengan chapterPasar
  }[];
  bidangs: Bidang[];            // dengan subBidang.kategoriProduk.jenisProduk
  jenisProduks: JenisProduk[];
  stats: {
    total_produk_katalog: number;
    total_stok: number;
    rata_rata_stok: number;
  };
}
```

> Mutasi produk katalog (store/update/destroy) ada di `routes-crud.md`.

---

## `GET /dashboard/pesanan` — Manajemen Pesanan

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.pesanan` |
| **Middleware** | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| **Controller** | `DashboardController@pesanan` |
| **Halaman Inertia** | `dashboard/PesananPage` |

### Prop Halaman

```typescript
{
  pesanan: {
    data: Pesanan[];            // dengan pembuat.chapterPasar, detailPesanan.produkKatalog.jenisProduk.kategoriProduk, detailPesanan.produkKatalog.kecamatan.chapterPasar
    total: number;
  };
  katalogTersedia: ProdukKatalog[]; // dengan jenisProduk.kategoriProduk, kecamatan.chapterPasar (hanya stok > 0)
  kecamatans: Kecamatan[];          // dengan chapterPasar
  stats: {
    total_pesanan: number;
    total_nilai_pesanan: number;
    total_volume_kg: number;
    total_bibit_batang: number;
    katalog_siap_pesan: number;
  };
}
```

> Mutasi pesanan (`store` dan `show`) ada di `routes-crud.md`.

---

## `GET /dashboard/hasil-panen` — Data Hasil Panen

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.hasil-panen` |
| **Middleware** | `auth`, `verified` |
| **Controller** | `HasilPanenController@index` |
| **Halaman Inertia** | `dashboard/HasilPanenPage` |

Mendukung pembatasan akses data (*fail-closed*):

- `super_admin` & `admin_pusat`: Akses seluruh hasil panen se-Kabupaten Banyumas.
- `admin_chapter`: Akses terbatas pada chapter pasarnya.
- `petani`: Akses terbatas pada lahan miliknya sendiri.

### Prop Halaman

```typescript
{
  hasilPanen: {
    data: HasilPanenItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
  stats: {
    total_panen_kg: number;
    total_panen_ton: number;
    total_laporan: number;
    total_disetujui: number;
    total_menunggu: number;
    total_ditolak: number;
    rasio_persetujuan: number | null;
    komoditas_terbanyak: { nama: string; total_kg: number } | null;
  };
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
```

---

## `POST /dashboard/hasil-panen` — Input Manual Hasil Panen Admin

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.hasil-panen.store` |
| **Middleware** | `auth`, `verified` (otorisasi di Form Request: `super_admin, admin_pusat, admin_chapter`) |
| **Controller** | `HasilPanenController@store` |
| **Form Request** | `StoreHasilPanenManualRequest` |

Catatan manual oleh admin **langsung berstatus `disetujui`** dan tersimpan dengan `sumber_pencatatan = 'admin'` serta `dicatat_oleh = ID admin`. Backend memvalidasi invariant `lahan_id === penanaman.lahan_id` dan kepemilikan lahan oleh petani.

### Body Request

```typescript
{
  petani_id: string;        // required, UUID petani valid
  lahan_id: string;         // required, UUID lahan valid (dimiliki petani_id)
  penanaman_id: string;     // required, UUID penanaman valid (berada pada lahan_id)
  tanggal_laporan: string;  // required, date, <= today
  jumlah_panen: number;     // required, integer, min:1
  foto?: File;              // nullable, image (max 2048 KB)
  catatan?: string;         // nullable, max 1000 karakter
}
```

---

## `GET /dashboard/hasil-panen/export` — Ekspor Data Hasil Panen (CSV)

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `dashboard.hasil-panen.export` |
| **Middleware** | `auth`, `verified` |
| **Controller** | `HasilPanenController@export` |
| **Response** | `StreamedResponse` (Content-Type: `text/csv; charset=UTF-8`) |

Mengalirkan seluruh baris data panen sesuai filter aktif dan pembatasan peran dengan UTF-8 BOM (`\xEF\xBB\xBF`) dan proteksi formula injection (menambahkan apostrof `'` jika karakter pertama diawali `=`, `+`, `-`, atau `@`).
