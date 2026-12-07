---
scope: dokumentasi-teknis
canonical-for: ["ringkasan teknis lengkap", "checklist pre-deployment", "variabel environment produksi"]
sources: ["docs/ARCHITECTURE.md", "docs/DOMAIN_MODEL.md", "docs/ROLES_WORKFLOW.md", "docs/api/", "README.md"]
last-verified: 2026-10-21
max-lines: 800
---

# ETAPE BMS — Dokumentasi Teknis

> **ETAPE BMS** (Etalase Pertanian Banyumas) — Aplikasi manajemen data pertanian dan pasar
> untuk melacak penanaman, laporan panen/tanam, lahan pertanian, chapter pasar, katalog produk,
> serta pengajuan perubahan data. Etalase bersifat **memajang produk tanpa transaksi jual-beli**
> dan **tidak mengekspos identitas petani** ke pengunjung publik.
>
> **Versi SRS acuan:** SRS Etape v1.3 (draft, 31/08/2026)

---

## 1. Gambaran Umum & Arsitektur

### 1.1 Tujuan Aplikasi

ETAPE BMS menyediakan:

1. **Dashboard internal** — manajemen data pertanian multi-role (SuperAdmin, AdminPusat, AdminChapter, Petani).
2. **Etalase publik** — halaman katalog produk tanpa login, menampilkan stok dan lahan chapter.
3. **Alur pengajuan** — mekanisme *staged approval* untuk laporan tanam, panen, bibit, dan perubahan data.
4. **Monitoring siklus tanam** — pelacakan progress panen real-time berdasarkan `tanggal_tanam + durasi_panen_hari`.

### 1.2 Arsitektur Sistem

Arsitektur yang digunakan adalah **Monolith SPA** dengan pola **Laravel + Inertia.js + React**:

- **Backend:** Laravel 13 bertindak sebagai server-side framework (MVC), menyiapkan data via Controller lalu mengirimkan **props** ke halaman React melalui adapter Inertia.
- **Frontend:** React 19 (SPA) menerima props dari Inertia, merender halaman klien tanpa perlu API endpoint terpisah.
- **Komunikasi:** Tidak ada REST/GraphQL API terpisah — data mengalir server → klien via **Inertia protocol** (JSON over HTTP dengan header `X-Inertia`). Navigasi klien menggunakan `<Link>` dan `router.visit()` dari `@inertiajs/react`.
- **Autentikasi:** Session-based via Laravel Fortify + Passkey (WebAuthn). Tidak menggunakan Sanctum/Passport token API.

### 1.3 Diagram Alur Data

```mermaid
graph TB
    subgraph "Browser - React 19 SPA"
        A["Halaman Inertia<br/>(resources/js/pages/)"]
        B["Komponen UI<br/>(components/ui/ & dashboard/)"]
        C["useForm / router.visit()"]
    end

    subgraph "Server - Laravel 13"
        D["Routes<br/>(web.php, settings.php)"]
        E["RoleMiddleware<br/>HandleInertiaRequests"]
        F["Controllers<br/>(DashboardController, dll.)"]
        G["Form Requests<br/>(StorePenanamanRequest, dll.)"]
        H["Models & Eloquent ORM"]
        I["Services<br/>(DashboardOverviewService,<br/>GlobalSearchService)"]
        J["Policies<br/>(PengajuanPolicy, dll.)"]
    end

    subgraph "Database - MySQL"
        K["Tabel: user, chapter_pasar,<br/>kecamatan, lahan, penanaman,<br/>bibit_pohon, pengajuan, dll."]
    end

    A --> C
    C -->|"HTTP Request<br/>(X-Inertia)"| D
    D --> E
    E --> F
    F --> G
    F --> J
    F --> I
    I --> H
    H --> K
    F -->|"Inertia::render()"| A
    A --> B
```

### 1.4 Diagram Alur Pengajuan

```mermaid
stateDiagram-v2
    [*] --> diajukan: Petani mengajukan
    diajukan --> disetujui: Admin approve
    diajukan --> ditolak: Admin reject
    disetujui --> [*]: Data ditulis final ke database
    ditolak --> [*]: Proses berakhir
```

---

## 2. Tech Stack & Dependensi

### 2.1 Backend

| Komponen         | Versi / Paket                          | Keterangan                                           |
|------------------|----------------------------------------|------------------------------------------------------|
| PHP              | `^8.3`                                 | Minimum requirement                                  |
| Laravel          | `^13.17`                               | Framework utama                                      |
| Inertia Laravel  | `^3.0` (`inertiajs/inertia-laravel`)   | Adapter server-side Inertia                          |
| Fortify          | `^1.37.2` (`laravel/fortify`)          | Autentikasi (login, register, 2FA, password reset)   |
| Wayfinder        | `^0.1.14` (`laravel/wayfinder`)        | Generasi rute otomatis untuk frontend                |
| Tinker           | `^3.0` (`laravel/tinker`)              | REPL debugging                                       |
| Chisel           | `^0.1.0` (`laravel/chisel`)            | Dev tooling                                          |
| Pint             | `^1.27` (`laravel/pint`)               | PHP code formatter (PSR-12 / Laravel preset)         |
| Larastan         | `^3.9` (`larastan/larastan`)           | PHPStan wrapper Level 7                              |
| Pest             | `^5.1` (`pestphp/pest`)               | Testing framework                                    |
| Infection        | `^0.35` (`infection/infection`)        | Mutation testing                                     |
| Faker            | `^1.24` (`fakerphp/faker`)            | Factory data seeding                                 |

### 2.2 Frontend

| Komponen          | Versi / Paket                         | Keterangan                                           |
|-------------------|---------------------------------------|------------------------------------------------------|
| React             | `^19.2.0`                             | UI library                                           |
| TypeScript        | `^5.7.2`                              | Static typing                                        |
| Inertia React     | `^3.0.0` (`@inertiajs/react`)         | Adapter klien Inertia                                |
| Vite              | `^8.0.0`                              | Bundler / dev server                                 |
| Tailwind CSS      | `^4.3.3`                              | Utility-first CSS framework (v4)                     |
| Radix UI          | Berbagai `@radix-ui/react-*`          | Komponen primitif headless (Dialog, Select, dll.)    |
| Lucide React      | `^0.475.0`                            | Ikon library                                         |
| Sonner            | `^2.0.0`                              | Toast notification                                   |
| CVA               | `^0.7.1` (`class-variance-authority`) | Variant-based component styling                      |
| Passkeys          | `^0.2.0` (`@laravel/passkeys`)        | WebAuthn / Passkey di klien                          |
| React Compiler    | `^1.0.0` (`babel-plugin-react-compiler`) | Auto-memoization                                 |
| ESLint            | `^9.17.0`                             | Linter                                               |
| Prettier          | `^3.4.2`                              | Code formatter                                       |
| Vitest            | `^4.1.11`                             | Unit testing framework frontend                      |

### 2.3 Database & Penyimpanan

| Komponen         | Detail                                                        |
|------------------|---------------------------------------------------------------|
| Database         | **MySQL** (production) / **SQLite** (default `.env.example`)  |
| Session          | `database` driver                                             |
| Cache            | `database` driver                                             |
| Queue            | `database` driver                                             |
| File Storage     | `local` disk (default)                                        |
| UUID Primary Key | Semua model menggunakan `HasUuids` trait                      |

### 2.4 Tipografi (Vite Font Stack)

| Font                    | CSS Token      | Penggunaan                                               |
|-------------------------|----------------|----------------------------------------------------------|
| Plus Jakarta Sans       | `font-sans`    | Default UI: teks, judul, label, tombol                   |
| Plus Jakarta Sans (tabular) | `tabular-nums` | Angka bisnis: metrik, stok, persentase, harga        |
| JetBrains Mono          | `font-mono`    | Identifier teknis: UUID, kode petak (`L-AJI-001`)       |

---

## 3. Pengaturan Lokal (Local Development Setup)

### 3.1 Prasyarat Sistem

| Kebutuhan  | Versi Minimum |
|------------|---------------|
| PHP        | 8.3           |
| Composer   | 2.x           |
| Node.js    | 20.x LTS+     |
| NPM        | 10.x+         |
| MySQL      | 8.0+ (atau SQLite untuk pengembangan cepat) |

### 3.2 Langkah Instalasi

```bash
# 1. Clone repositori
git clone <repo-url> etape-proj
cd etape-proj

# 2. Salin file environment
cp .env.example .env

# 3. Konfigurasi database di .env
#    Untuk MySQL:
#    DB_CONNECTION=mysql
#    DB_HOST=127.0.0.1
#    DB_PORT=3306
#    DB_DATABASE=etape_bms
#    DB_USERNAME=root
#    DB_PASSWORD=

# 4. Instalasi dependensi backend
composer install

# 5. Generate application key
php artisan key:generate

# 6. Instalasi dependensi frontend
npm install

# 7. Migrasi database + seeding data awal
php artisan migrate --seed

# 8. Jalankan development server
composer run dev
```

> **Catatan:** `composer run dev` menjalankan `php artisan dev` yang secara paralel memulai
> server Laravel dan Vite dev server (HMR).

### 3.3 Akun Bawaan Seeder

Seeder (`DatabaseSeeder.php`) membuat akun demo untuk setiap role. Periksa file seeder
untuk kredensial default setelah menjalankan `php artisan migrate --seed`.

---

## 4. Referensi Variabel Environment

| Variabel                  | Nilai Default              | Fungsi                                                  |
|---------------------------|----------------------------|---------------------------------------------------------|
| `APP_NAME`                | `Etalase Pertanian`        | Nama aplikasi, tampil di title bar dan email             |
| `APP_ENV`                 | `local`                    | Environment: `local`, `staging`, `production`            |
| `APP_DEBUG`               | `true`                     | Aktifkan mode debug (nonaktifkan di production)          |
| `APP_URL`                 | `http://localhost:8000`    | Base URL aplikasi                                        |
| `APP_LOCALE`              | `id`                       | Bahasa default (Indonesia)                               |
| `DB_CONNECTION`           | `sqlite`                   | Driver database (`mysql` untuk production)               |
| `DB_HOST`                 | `127.0.0.1`                | Host database MySQL                                      |
| `DB_PORT`                 | `3306`                     | Port database MySQL                                      |
| `DB_DATABASE`             | `laravel`                  | Nama database                                            |
| `DB_USERNAME`             | `root`                     | Username database                                        |
| `DB_PASSWORD`             | *(kosong)*                 | Password database                                        |
| `SESSION_DRIVER`          | `database`                 | Driver penyimpanan sesi                                  |
| `CACHE_STORE`             | `database`                 | Driver penyimpanan cache                                 |
| `QUEUE_CONNECTION`        | `database`                 | Driver antrian (queue)                                   |
| `BCRYPT_ROUNDS`           | `12`                       | Jumlah putaran hashing Bcrypt                            |
| `MAIL_MAILER`             | `log`                      | Driver email (`smtp` untuk production)                   |
| `VITE_APP_NAME`           | `${APP_NAME}`              | Nama aplikasi yang diekspos ke frontend via Vite         |

---

## 5. Arsitektur Backend & Database

### 5.1 Skema Database (Model & Relasi)

Proyek memiliki **19 model Eloquent** dengan relasi berikut:

```mermaid
erDiagram
    USER ||--o{ LAHAN : "memiliki"
    USER ||--o{ PENGAJUAN : "mengajukan"
    USER }o--|| CHAPTER_PASAR : "tergabung di"
    CHAPTER_PASAR ||--o{ KECAMATAN : "membawahi"
    KECAMATAN ||--o{ LAHAN : "memiliki"
    LAHAN ||--o{ PENANAMAN : "ditanami"
    LAHAN ||--o{ BIBIT_POHON : "ditanami bibit"
    LAHAN ||--o{ LAPORAN_TANAM : "dilaporkan tanam"
    LAHAN ||--o{ LAPORAN_PANEN : "dilaporkan panen"
    LAHAN ||--o{ LAPORAN_BIBIT : "dilaporkan bibit"

    BIDANG ||--o{ SUB_BIDANG : "memiliki"
    SUB_BIDANG ||--o{ KATEGORI_PRODUK : "memiliki"
    KATEGORI_PRODUK ||--o{ JENIS_PRODUK : "menaungi"
    JENIS_PRODUK ||--o{ PENANAMAN : "jenis tanaman"
    JENIS_PRODUK ||--o{ PRODUK_KATALOG : "ditampilkan di"

    PENGAJUAN ||--o| LAPORAN_PANEN : "berisi"
    PENGAJUAN ||--o| LAPORAN_TANAM : "berisi"
    PENGAJUAN ||--o| LAPORAN_BIBIT : "berisi"
    PENGAJUAN ||--o| PERUBAHAN_DATA : "berisi"
    PENANAMAN ||--o{ LAPORAN_PANEN : "dilaporkan"
    PENANAMAN ||--o{ LAPORAN_TANAM : "dilaporkan"
    BIBIT_POHON ||--o{ LAPORAN_BIBIT : "dilaporkan"

    PRODUK_KATALOG }o--o| KECAMATAN : "opsional lokasi"
```

### 5.2 Daftar Tabel Utama

| Tabel             | Model Eloquent    | Kolom Kunci                                                        | Catatan                                              |
|-------------------|-------------------|--------------------------------------------------------------------|------------------------------------------------------|
| `user`            | `User`            | `id (uuid)`, `nama`, `email`, `password`, `role`, `chapter_pasar_id`, `kelompok_tani`, `kontak` | Single table, role-based (`super_admin`, `admin_pusat`, `admin_chapter`, `petani`) |
| `chapter_pasar`   | `ChapterPasar`    | `id (uuid)`, `nama`                                               | Level wilayah tertinggi                               |
| `kecamatan`       | `Kecamatan`       | `id (uuid)`, `chapter_pasar_id`, `nama`                           | Membawahi lahan-lahan                                 |
| `lahan`           | `Lahan`           | `id (uuid)`, `nama_lahan`, `kecamatan_id`, `user_id`, `luas_lahan`, `kapasitas`, `status_lahan` | Status: `aktif`, `inaktif`, `belum_verifikasi`  |
| `bidang`          | `Bidang`          | `id (uuid)`, `nama_bidang`                                        | Eks. `super_kategori`, direname via migrasi           |
| `sub_bidang`      | `SubBidang`       | `id (uuid)`, `bidang_id`, `nama_sub_bidang`                       | Level 2 klasifikasi produk                            |
| `kategori_produk` | `KategoriProduk`  | `id (uuid)`, `sub_bidang_id`, `nama_kategori`                     | Level 3 klasifikasi produk                            |
| `jenis_produk`    | `JenisProduk` (STI) | `id (uuid)`, `kategori_produk_id`, `nama_jenis`, `type`, `durasi_panen_hari`, `pola_panen`, `interval_panen_hari`, `jumlah_interval`, `metode_perbanyakan` | **Single Table Inheritance**: `type` = `tanaman` atau `bibit_pohon` |
| `penanaman`       | `Penanaman`       | `id (uuid)`, `lahan_id`, `jenis_id`, `nama_jenis`, `tanggal_tanam`, `populasi`, `status` | Extends `ItemProduksi`; status: `diajukan`, `disetujui`, `ditolak` |
| `bibit_pohon`     | `BibitPohon`      | `id (uuid)`, `lahan_id`, `jenis_id`, `nama_jenis`, `status`, `umur_bulan`, `tinggi_bibit_cm`, `stok_bibit` | Extends `ItemProduksi`; progress = tinggi cm       |
| `pengajuan`       | `Pengajuan`       | `id (uuid)`, `user_id`, `disetujuiOleh`, `tipe_pengajuan`, `status`, `resolved_at` | Tipe: `laporan_panen`, `laporan_tanam`, `laporan_bibit`, `perubahan_data` |
| `laporan_panen`   | `LaporanPanen`    | `id (uuid)`, `pengajuan_id`, `penanaman_id`, `lahan_id`, `tanggal_laporan`, `jumlah_panen`, `foto_url`, `catatan` | Child dari Pengajuan |
| `laporan_tanam`   | `LaporanTanam`    | `id (uuid)`, `pengajuan_id`, `penanaman_id`, `lahan_id`, `tanggal_laporan`, `foto_url`, `catatan` | Child dari Pengajuan |
| `laporan_bibit`   | `LaporanBibit`    | `id (uuid)`, `pengajuan_id`, `bibit_id`, `lahan_id`, `tanggal_laporan`, `foto_url`, `catatan` | Child dari Pengajuan |
| `perubahan_data`  | `PerubahanData`   | `id (uuid)`, `pengajuan_id`, `data_lama`, `data_baru`             | Child dari Pengajuan                                  |
| `produk_katalog`  | `ProdukKatalog`   | `id (uuid)`, `jenis_id`, `kecamatan_id`, `stok`, `harga`          | Entitas katalog publik terpisah dari Penanaman        |
| `pesanan`         | `Pesanan`         | `id (uuid)`, `dibuat_oleh`, `total_harga`                         | Transaksi pemesanan produk katalog oleh admin         |
| `detail_pesanan`  | `DetailPesanan`   | `id (uuid)`, `pesanan_id`, `produk_katalog_id`, `jumlah`, `harga_satuan` | Rincian item pesanan dengan snapshot harga satuan |

### 5.3 Enum yang Digunakan

| Enum PHP              | Nilai                                         | Tabel Terkait         |
|------------------------|-----------------------------------------------|-----------------------|
| `StatusLahan`          | `aktif`, `inaktif`, `belum_verifikasi`         | `lahan`               |
| `StatusPenanaman`      | `diajukan`, `disetujui`, `ditolak`             | `penanaman`, `bibit_pohon` |
| `StatusPengajuan`      | `diajukan`, `disetujui`, `ditolak`             | `pengajuan`           |
| `TipePengajuan`        | `laporan_panen`, `laporan_tanam`, `perubahan_data`, `laporan_bibit` | `pengajuan` |
| `TipeJenisProduk`      | `tanaman`, `bibit_pohon`                       | `jenis_produk`        |
| `PolaPanen`            | `sekali_panen`, `panen_berulang`               | `jenis_produk`        |
| `MetodePerbanyakan`    | `bibit`, `stek`, `cangkok`, `okulasi`          | `jenis_produk`        |

### 5.4 Hierarki Model Inheritance

```
ItemProduksi (abstract Model)
├── Penanaman
│   └── hitungProgress()  → persentase 0-100%
└── BibitPohon
    └── hitungProgress()  → tinggi bibit dalam cm

JenisProduk (concrete, STI base via newFromBuilder override)
├── JenisTanaman (type = 'tanaman')
│   └── durasi_panen_hari, pola_panen, interval_panen_hari, jumlah_interval
└── JenisBibitPohon (type = 'bibit_pohon')
    └── metode_perbanyakan
```

### 5.5 Endpoint Web (Ringkasan Rute)

#### Rute Publik (tanpa autentikasi)

| Metode | URL                     | Controller                    | Aksi       | Keterangan                |
|--------|-------------------------|-------------------------------|------------|---------------------------|
| GET    | `/`                     | —                             | Inertia    | Halaman welcome           |
| GET    | `/katalog`              | `KatalogProdukController`     | `index`    | Daftar katalog produk     |
| GET    | `/katalog/{id}`         | `KatalogProdukController`     | `show`     | Detail produk katalog     |
| GET    | `/sigaokmas`            | `SiklusTanamController`       | `sigaokmas`| Redirect ke SIGAOKMAS     |

#### Rute Autentikasi (semua role)

| Metode | URL                         | Controller              | Aksi       | Keterangan                      |
|--------|-----------------------------|-------------------------|------------|---------------------------------|
| GET    | `/dashboard`                | `DashboardController`   | `index`    | Dashboard utama (sesuai role)   |
| GET    | `/dashboard/global-search`  | `GlobalSearchController`| `search`   | Pencarian global (throttle 60/menit) |
| GET    | `/dashboard/siklus-tanam`   | `DashboardController`   | `siklusTanam` | Halaman siklus tanam         |

#### Rute SuperAdmin & AdminPusat

| Metode     | URL                           | Controller                 | Aksi             |
|------------|-------------------------------|----------------------------|------------------|
| GET        | `/dashboard/chapter-pasar`    | `DashboardController`      | `chapterPasar`   |
| GET        | `/dashboard/kecamatan`        | `DashboardController`      | `kecamatan`      |
| GET        | `/dashboard/bidang`           | `BidangController`         | `index`          |
| GET        | `/dashboard/sub-bidang`       | `SubBidangController`      | `index`          |
| GET        | `/dashboard/kategori-produk`  | `KategoriProdukController` | `index`          |
| GET        | `/dashboard/jenis-produk`     | `JenisProdukController`    | `index`          |
| POST/PUT/DELETE | `/chapter-pasar`         | `ChapterPasarController`   | CRUD             |
| POST/PUT/DELETE | `/kecamatan`             | `KecamatanController`      | CRUD             |
| POST/PUT/DELETE | `/lahan`                 | `LahanController`          | CRUD             |
| POST/PUT/DELETE | `/admin`                 | `AdminController`          | CRUD             |
| POST/PUT/DELETE | `/bidang`                | `BidangController`         | CRUD             |
| POST/PUT/DELETE | `/sub-bidang`            | `SubBidangController`      | CRUD             |
| POST/PUT/DELETE | `/kategori-produk`       | `KategoriProdukController` | CRUD             |
| POST/PUT/DELETE | `/jenis-produk`          | `JenisProdukController`    | CRUD             |
| POST/PUT/DELETE | `/katalog`               | `KatalogProdukController`  | CRUD             |

#### Rute Admin (SuperAdmin, AdminPusat, AdminChapter)

| Metode | URL                             | Controller                     | Aksi             |
|--------|---------------------------------|--------------------------------|------------------|
| GET    | `/dashboard/lahan`              | `DashboardController`          | `lahan`          |
| GET    | `/dashboard/petani`             | `DashboardController`          | `petani`         |
| GET    | `/dashboard/pelaporan`          | `DashboardController`          | `pusatPelaporan` |
| GET    | `/dashboard/produk-katalog`     | `DashboardController`          | `produkKatalog`  |
| POST   | `/petani/register`              | `PetaniController`             | `store`          |
| PUT    | `/petani/{petani}`              | `PetaniController`             | `update`         |
| DELETE | `/petani/{petani}`              | `PetaniController`             | `destroy`        |
| POST   | `/pengajuan/{id}/approve`       | `PengajuanPenanamanController` | `approve`        |
| POST   | `/pengajuan/{id}/reject`        | `PengajuanPenanamanController` | `reject`         |

#### Rute SuperAdmin Eksklusif

| Metode | URL                   | Controller            | Aksi              |
|--------|-----------------------|-----------------------|-------------------|
| GET    | `/dashboard/admin`    | `DashboardController` | `adminManagement` |

#### Rute Siklus Tanam & Bibit Pohon (semua role terauthentikasi)

| Metode | URL                          | Controller              | Aksi      |
|--------|------------------------------|-------------------------|-----------|
| POST   | `/siklus-tanam`              | `SiklusTanamController` | `store`   |
| PUT    | `/siklus-tanam/{penanaman}`  | `SiklusTanamController` | `update`  |
| DELETE | `/siklus-tanam/{penanaman}`  | `SiklusTanamController` | `destroy` |
| POST   | `/bibit-pohon`               | `BibitPohonController`  | `store`   |
| PUT    | `/bibit-pohon/{bibitPohon}`  | `BibitPohonController`  | `update`  |
| DELETE | `/bibit-pohon/{bibitPohon}`  | `BibitPohonController`  | `destroy` |

#### Rute Pengajuan Petani

| Metode | URL                             | Controller                     | Aksi                   |
|--------|---------------------------------|--------------------------------|------------------------|
| POST   | `/pengajuan/perubahan-data`     | `PengajuanPenanamanController` | `ajukanPerubahanData`  |
| POST   | `/pengajuan/laporan-panen`      | `PengajuanPenanamanController` | `ajukanLaporanPanen`   |
| POST   | `/pengajuan/laporan-tanam`      | `PengajuanPenanamanController` | `ajukanLaporanTanam`   |
| POST   | `/pengajuan/laporan-bibit`      | `PengajuanPenanamanController` | `ajukanLaporanBibit`   |

#### Rute Pengaturan Profil & Keamanan

| Metode | URL                      | Controller          | Aksi       |
|--------|--------------------------|---------------------|------------|
| GET    | `/settings`              | —                   | Inertia    |
| GET    | `/settings/profile`      | `ProfileController` | `edit`     |
| PATCH  | `/settings/profile`      | `ProfileController` | `update`   |
| DELETE | `/settings/profile`      | `ProfileController` | `destroy`  |
| GET    | `/settings/security`     | `SecurityController`| `edit`     |
| PUT    | `/settings/password`     | `SecurityController`| `update`   |
| GET    | `/settings/appearance`   | —                   | Inertia    |

### 5.6 Form Requests (Validasi)

| Form Request                        | Dipakai Oleh                   |
|-------------------------------------|--------------------------------|
| `StorePenanamanRequest`             | `SiklusTanamController@store`  |
| `UpdatePenanamanRequest`            | `SiklusTanamController@update` |
| `StoreBibitPohonRequest`            | `BibitPohonController@store`   |
| `UpdateBibitPohonRequest`           | `BibitPohonController@update`  |
| `StoreBidangRequest`                | `BidangController@store`       |
| `UpdateBidangRequest`               | `BidangController@update`      |
| `StoreSubBidangRequest`             | `SubBidangController@store`    |
| `UpdateSubBidangRequest`            | `SubBidangController@update`   |
| `StoreKategoriProdukRequest`        | `KategoriProdukController@store` |
| `UpdateKategoriProdukRequest`       | `KategoriProdukController@update` |
| `StoreJenisProdukRequest`           | `JenisProdukController@store`  |
| `UpdateJenisProdukRequest`          | `JenisProdukController@update` |
| `StoreProdukKatalogRequest`         | `KatalogProdukController@store` |
| `UpdateProdukKatalogRequest`        | `KatalogProdukController@update` |
| `StorePengajuanLaporanPanenRequest` | `PengajuanPenanamanController@ajukanLaporanPanen` |
| `StorePengajuanLaporanTanamRequest` | `PengajuanPenanamanController@ajukanLaporanTanam` |
| `StorePengajuanLaporanBibitRequest` | `PengajuanPenanamanController@ajukanLaporanBibit` |
| `StorePengajuanPerubahanDataRequest`| `PengajuanPenanamanController@ajukanPerubahanData` |

### 5.7 Policies (Otorisasi)

| Policy              | Model         | Metode                      | Logika                                                                     |
|---------------------|---------------|-----------------------------|----------------------------------------------------------------------------|
| `PengajuanPolicy`   | `Pengajuan`   | `approve`, `reject`         | SuperAdmin/AdminPusat: selalu boleh. AdminChapter: hanya chapter sendiri.  |
| `PenanamanPolicy`   | `Penanaman`   | *(CRUD authorization)*      | Berbasis role dan kepemilikan lahan                                         |
| `BibitPohonPolicy`  | `BibitPohon`  | *(CRUD authorization)*      | Berbasis role dan kepemilikan lahan                                         |
| `UserPolicy`        | `User`        | *(manage authorization)*    | SuperAdmin/AdminPusat: kelola user                                          |

### 5.8 Services

| Service                   | Tanggung Jawab                                                                    |
|---------------------------|-----------------------------------------------------------------------------------|
| `DashboardOverviewService`| Membangun payload data metrik, produk siap panen, jadwal panen mendatang (14 hari), dan komposisi pasokan. |
| `GlobalSearchService`     | Pencarian global lintas entitas (user, chapter, kecamatan, lahan, penanaman, produk, dll.). |
| `InertiaSharedDataService`| Menyediakan data master (dropdown options) dan notifikasi yang di-share ke semua halaman via middleware. |
| `Sigaokmas`               | Integrasi tautan keluar ke sistem SIGAOKMAS (harga pasar).                         |

### 5.9 Middleware

| Middleware              | Alias      | Fungsi                                                             |
|-------------------------|------------|--------------------------------------------------------------------|
| `HandleInertiaRequests`  | —          | Share `auth.user`, `notifications`, `master`, `sidebarOpen` ke semua halaman Inertia. |
| `RoleMiddleware`         | `role`     | Memeriksa `$request->user()->role` terhadap daftar role yang diizinkan; abort 403 jika tidak cocok. |
| `HandleAppearance`       | —          | Mengelola cookie pengaturan tema (light/dark mode).                |

### 5.10 Background Jobs, Queues & Schedulers

Saat ini **tidak ada** background job, queue worker, atau scheduler kustom yang terdefinisi.
Queue connection di-set `database` tetapi belum digunakan secara aktif.

---

## 6. Struktur Frontend & Konvensi

### 6.1 Struktur Folder Frontend

```
resources/js/
├── app.tsx                  # Entry point Inertia (createInertiaApp)
├── pages/                   # Halaman Inertia (1:1 dengan route)
│   ├── welcome.tsx          # Landing page publik
│   ├── auth/                # Login, Register, Forgot Password, 2FA, dll.
│   ├── dashboard/           # 13 halaman dashboard (per role/fitur)
│   │   ├── SuperAdminDashboard.tsx
│   │   ├── AdminPusatDashboard.tsx
│   │   ├── AdminChapterDashboard.tsx
│   │   ├── PetaniDashboard.tsx
│   │   ├── ChapterPasarPage.tsx
│   │   ├── KecamatanPage.tsx
│   │   ├── LahanPage.tsx
│   │   ├── PetaniPage.tsx
│   │   ├── SiklusTanamPage.tsx
│   │   ├── JenisProdukPage.tsx
│   │   ├── PusatPelaporanPage.tsx
│   │   ├── ProdukKatalogPage.tsx
│   │   └── ManajemenAdminPage.tsx
│   ├── katalog/             # Halaman katalog publik
│   ├── bidang/              # Halaman bidang klasifikasi
│   ├── sub-bidang/          # Halaman sub-bidang klasifikasi
│   ├── kategori-produk/     # Halaman kategori produk
│   └── settings/            # Profil, Keamanan, Tampilan
├── components/
│   ├── ui/                  # 27 komponen primitif Shadcn/Radix
│   ├── dashboard/           # 31 komponen dashboard
│   │   └── forms/           # 17 form drawer (CRUD entities + pengajuan)
│   ├── katalog/             # 6 komponen katalog publik
│   └── landing/             # Komponen halaman landing
├── layouts/
│   ├── app-layout.tsx       # Layout aplikasi umum
│   ├── auth-layout.tsx      # Layout halaman autentikasi
│   ├── dashboard-layout.tsx # Layout dashboard SPA (sidebar + header + content)
│   ├── public-layout.tsx    # Layout halaman publik
│   └── settings/            # Layout halaman pengaturan
├── hooks/                   # 10 custom hooks
│   ├── use-appearance.tsx   # Tema light/dark
│   ├── use-clipboard.ts     # Salin ke clipboard
│   ├── use-current-url.ts   # URL aktif untuk navigasi
│   ├── use-dashboard-params.ts # Parameter query dashboard
│   ├── use-drawer-history.ts   # Riwayat buka/tutup drawer
│   ├── use-flash-toast.ts   # Flash message → toast
│   ├── use-mobile.tsx       # Deteksi perangkat mobile
│   └── ...
├── types/                   # Definisi TypeScript
│   ├── dashboard.ts         # 20+ interface domain bisnis
│   ├── auth.ts              # Tipe autentikasi
│   ├── navigation.ts        # Tipe navigasi sidebar
│   └── ui.ts                # Tipe UI generik
├── constants/               # Konstanta bisnis
│   ├── roles.ts             # USER_ROLES, formatRole(), canManageWilayah()
│   ├── statuses.ts          # Status enum mappings
│   ├── routes.ts            # Route name constants
│   └── params.ts            # Query parameter constants
├── lib/                     # Utility functions
├── actions/                 # Server action helpers
├── routes/                  # Generated Wayfinder route definitions
├── wayfinder/               # Generated Wayfinder output
└── test/                    # Frontend test files
```

### 6.2 State Management & Data Fetching

| Aspek              | Implementasi                                                                     |
|--------------------|---------------------------------------------------------------------------------|
| State Management   | **Tidak ada state manager global** (Redux/Zustand). Props Inertia + React local state. |
| Data Fetching      | **Inertia props** — data dikirim dari Controller via `Inertia::render()`.       |
| Form Handling      | `useForm()` dari `@inertiajs/react` untuk POST/PUT/DELETE + validasi server.    |
| Navigasi           | `router.visit()` dan `<Link>` dari `@inertiajs/react`.                         |
| Rute Klien         | **Wayfinder** — auto-generated type-safe route helpers di `resources/js/wayfinder/`. |
| Notifikasi         | **Sonner** toast + data notifikasi via Inertia shared data.                     |

### 6.3 Manajemen Autentikasi Sisi Klien

- **Mekanisme:** Session-based (cookie `laravel_session`). Tidak ada token API di klien.
- **Data User:** Di-share via `HandleInertiaRequests` middleware ke `auth.user` prop.
- **Guard Rute:** Middleware Laravel (`auth`, `verified`, `role:...`) menjaga akses server-side. Tidak ada route guard klien — jika user tidak terautentikasi, Laravel redirect ke `/login`.
- **2FA:** Fortify Two-Factor Authentication + Passkey WebAuthn.
- **Halaman Auth:** Login, Register, Forgot Password, Reset Password, Verify Email, Two-Factor Challenge, Confirm Password.

### 6.4 Layout System

| Layout                | Digunakan Untuk                               | Pemilihan                            |
|-----------------------|-----------------------------------------------|--------------------------------------|
| `PublicLayout`        | `welcome`, `katalog/*`                        | Halaman publik tanpa sidebar         |
| `AuthLayout`          | `auth/*` (login, register, dll.)              | Halaman autentikasi minimalis        |
| `DashboardLayout`     | `dashboard/*`                                 | Sidebar + Header + Content area      |
| `SettingsLayout`      | `settings/*` (kecuali index)                  | Layout pengaturan profil             |

Pemilihan layout dilakukan di `app.tsx` via fungsi `layout(name)` berdasarkan nama page.

---

## 7. Testing

### 7.1 Kerangka Testing

| Aspek      | Tools                         |
|------------|-------------------------------|
| Backend    | **Pest PHP** v5.1 + PHPUnit  |
| Frontend   | **Vitest** v4.1 + Testing Library + JSDOM |
| Mutation   | **Infection** v0.35           |

### 7.2 Test Suite Backend

**Feature Tests (20 file):**

| Test File                        | Cakupan                                          |
|----------------------------------|--------------------------------------------------|
| `AdminUserManagementTest`        | CRUD akun admin oleh SuperAdmin                  |
| `BibitPohonCrudTest`             | CRUD bibit pohon                                 |
| `BibitPohonProgressTest`         | Kalkulasi progress bibit (cm)                    |
| `DashboardSeederTest`            | Validasi data seeder                             |
| `DashboardTest`                  | Akses dashboard per role                         |
| `GlobalSearchTest`               | Pencarian global lintas entitas                  |
| `JenisProdukSTITest`             | Single Table Inheritance jenis produk            |
| `KatalogProdukTest`              | Halaman katalog publik                           |
| `KelolaGlobalProdukTest`         | CRUD produk level global                         |
| `KelolaPerChapterProdukTest`     | CRUD produk per chapter                          |
| `LahanModelTest`                 | Model dan relasi lahan                           |
| `LaporanBibitTest`               | Pengajuan laporan bibit                          |
| `LaporanTanamTest`               | Pengajuan laporan tanam                          |
| `PenanamanProgressTest`          | Kalkulasi progress panen (%, berulang, interval) |
| `PetaniRegistrationTest`         | Registrasi petani berjenjang                     |
| `ProdukKatalogTest`              | CRUD produk katalog                              |
| `RoleMiddlewareTest`             | Middleware role authorization                    |
| `SecurityAuthorizationTest`      | Pengujian keamanan dan otorisasi                 |
| `SharedMasterDataTest`           | Data master shared Inertia                       |

### 7.3 Perintah Testing

```bash
# Jalankan seluruh test suite backend
php artisan test

# Jalankan test spesifik
php artisan test --filter=PenanamanProgressTest

# Jalankan test frontend
npm run test

# Mutation testing
composer run test:mutation

# Coverage
composer run test:coverage   # Backend (min 60%)
npm run test:coverage        # Frontend

# Architecture tests
composer run test:arch
```

---

## 8. Build & Deployment

### 8.1 Build Produksi

```bash
# 1. Build aset frontend
npm run build
# Atau dengan SSR:
npm run build:ssr

# 2. Optimasi Laravel
php artisan optimize
php artisan config:cache
php artisan route:cache
php artisan view:cache

# 3. Jalankan migrasi (production)
php artisan migrate --force
```

### 8.2 Contoh Konfigurasi Nginx

```nginx
server {
    listen 80;
    server_name etape.banyumaskab.go.id;
    root /var/www/etape-proj/public;

    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### 8.3 Checklist Pre-Deployment

```bash
# Jalankan CI check lengkap
composer run ci:check

# Mencakup secara berurutan:
# 1. php artisan optimize:clear
# 2. npm run build
# 3. npm run lint:check
# 4. npm run format:check
# 5. npm run types:check
# 6. composer run lint:check (Pint)
# 7. composer run types:check (PHPStan)
# 8. npm run test (Vitest)
# 9. php artisan test (Pest)
# 10. composer audit (security)
# 11. npm audit (security)
```

### 8.4 Variabel Environment Production

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://etape.banyumaskab.go.id

DB_CONNECTION=mysql
DB_HOST=<db-host>
DB_DATABASE=etape_production
DB_USERNAME=<db-user>
DB_PASSWORD=<db-password>

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database

MAIL_MAILER=smtp
MAIL_HOST=<smtp-host>
MAIL_PORT=587
MAIL_USERNAME=<smtp-user>
MAIL_PASSWORD=<smtp-password>
MAIL_FROM_ADDRESS=noreply@etape.banyumaskab.go.id
```

---

## 9. Perintah Referensi Cepat

| Tugas                        | Perintah                                        |
|------------------------------|-------------------------------------------------|
| Jalankan dev server          | `composer run dev`                              |
| Jalankan tes backend         | `php artisan test`                              |
| Jalankan tes frontend        | `npm run test`                                  |
| Tes tunggal backend          | `php artisan test --filter=<NamaTest>`          |
| Lint PHP                     | `composer run lint`                             |
| Lint TypeScript              | `npm run lint`                                  |
| Format kode                  | `npm run format`                                |
| Type-check PHP               | `composer run types:check`                      |
| Type-check TypeScript        | `npm run types:check`                           |
| Build produksi               | `npm run build`                                 |
| Migrasi database             | `php artisan migrate`                           |
| Migrasi + seed               | `php artisan migrate --seed`                    |
| CI check lengkap             | `composer run ci:check`                         |
| Mutation testing             | `composer run test:mutation`                    |

---

## 10. Peran Pengguna & Hierarki Akses

```mermaid
graph TD
    SA["SuperAdmin<br/>(akses penuh)"]
    AP["AdminPusat<br/>(kelola wilayah, chapter,<br/>kecamatan, petani, approval)"]
    AC["AdminChapter<br/>(kelola chapter sendiri,<br/>petani, approval lokal)"]
    PT["Petani<br/>(input penanaman,<br/>ajukan pengajuan)"]

    SA -->|"registrasi"| AP
    SA -->|"registrasi"| AC
    SA -->|"registrasi"| PT
    AP -->|"registrasi"| PT
    AC -->|"registrasi"| PT

    style SA fill:#dc2626,color:#fff
    style AP fill:#ea580c,color:#fff
    style AC fill:#2563eb,color:#fff
    style PT fill:#16a34a,color:#fff
```

| Role             | Registrasi        | Akses Khusus                                           |
|------------------|-------------------|--------------------------------------------------------|
| `super_admin`    | AP, AC, PT        | Kelola akun admin, akses penuh ke semua fitur          |
| `admin_pusat`    | PT                | Kelola wilayah, chapter, kecamatan; approval override  |
| `admin_chapter`  | PT (chapter-nya)  | Kelola chapter sendiri, petani di chapter, approval    |
| `petani`         | —                 | Input penanaman, ajukan pengajuan                      |

---

## 11. Catatan Arsitektur & Gotchas

1. **Autentikasi Fortify + Passkey:** Konfigurasi autentikasi diatur di `FortifyServiceProvider` dan `config/fortify.php`. Jangan modifikasi tanpa memahami alur 2FA dan Passkey.

2. **Single Table Inheritance (STI) di `jenis_produk`:** Kolom `type` menentukan subclass (`JenisTanaman` / `JenisBibitPohon`). Metode `newFromBuilder()` di-override untuk hydrate ke subclass yang benar. Query via `JenisProduk::query()` mengembalikan campuran kedua tipe.

3. **ItemProduksi Abstract:** `Penanaman` dan `BibitPohon` extend `ItemProduksi`. Method `hitungProgress()` mengembalikan **persentase** (0-100%) untuk Penanaman, tetapi **tinggi cm** untuk BibitPohon.

4. **Staged Approval (Pengajuan):** Data TIDAK langsung ditulis ke tabel final. Status `diajukan` → admin review → `disetujui` (data final ditulis) atau `ditolak` (diabaikan).

5. **Wayfinder Auto-Generation:** File di `resources/js/wayfinder/` dan `resources/js/routes/` di-generate otomatis. Jangan edit manual.

6. **SIGAOKMAS:** Hanya tautan redirect keluar ke sistem eksternal harga pasar, bukan sinkronisasi data.

7. **UUID Primary Keys:** Semua model menggunakan UUID (`HasUuids`), bukan auto-increment integer.

8. **Password Policy Production:** Minimal 12 karakter, campuran huruf besar-kecil, angka, simbol, dan wajib uncompromised (via `Password::defaults()`).

9. **Direktori Terlarang:** Jangan sentuh `vendor/`, `node_modules/`, `public/build/`, `bootstrap/cache/`, `storage/inertia-devtools/`.

10. **CarbonImmutable:** Aplikasi menggunakan `CarbonImmutable` sebagai default Date facade untuk mencegah mutasi tanggal yang tidak disengaja.

11. **Destructive Command Protection:** Di environment production, perintah destruktif DB (`migrate:fresh`, `db:wipe`) diblokir otomatis via `DB::prohibitDestructiveCommands()`.

12. **React Compiler:** Proyek mengaktifkan `babel-plugin-react-compiler` untuk auto-memoization komponen React — tidak perlu manual `useMemo`/`useCallback` untuk optimasi rendering.
