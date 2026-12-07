---
scope: domain-model
canonical-for: ["entitas domain", "atribut & kolom", "relasi", "enum", "ERD", "tipe TypeScript model"]
sources: ["app/Models/", "app/Enums/", "database/migrations/"]
last-verified: 2026-11-16
---

# Model Domain

> Berkas kanonik untuk entitas, atribut, relasi, dan enum. Bila kode dan berkas ini berselisih, **kode yang benar** — selaraskan berkas ini pada komit yang sama.

Semua `id` adalah **UUID v4**. Semua timestamp memakai konvensi `created_at` / `updated_at`.

---

## 1. Entitas & Atribut

### Pengguna (abstract)

Turunan: `SuperAdmin`, `AdminPusat`, `AdminChapter`, `Petani` (role-based pada tabel `user`).

Kolom `user`: `id` uuid, `nama` string, `email` string (unique), `email_verified_at` timestamp, `password` string, `role` enum, `kontak` string nullable, `chapter_pasar_id` uuid FK nullable, `foto_url` string nullable, timestamps.

- Khusus role **Petani**: atribut tambahan `kelompok_tani` (?string, nullable) mencatat afiliasi kelompok tani binaan.
- Method: `login(): bool`, `kelolaAkunAdmin()`, `kelolaWilayah()`, `kelolaChapter()`, `kelolaKecamatan()`, `kelolaPetani()`, `approvePengajuan()`, `buatPesanan()`, `inputPenanaman()`, `ajukanPengajuan()`. Relasi `1 — *` memiliki Pesanan (`dibuat_oleh`).

### ChapterPasar

`id` uuid, `nama` string, `foto_url` string nullable. Relasi `1 — *` **membawahi** Kecamatan; `1 — *` memiliki Pengguna.

### Kecamatan

`id` uuid, `chapter_pasar_id` uuid FK, `nama` string, `foto_url` string nullable. Relasi `1 — *` **memiliki** Lahan.

### Lahan

`id` uuid, `nama_lahan` string nullable, `kecamatan_id` uuid FK, `user_id` uuid FK (pemilik/petani), `luas_lahan` float, `kapasitas` int (default 0), `status_lahan` enum (`aktif`, `inaktif`, `belum_verifikasi`, default `belum_verifikasi`), timestamps.

### ItemProduksi (abstract)

`id` uuid, `lahan_id` uuid FK, `jenis_id` uuid FK, `nama_jenis` string (denormalisasi dari JenisProduk), timestamps, method `hitungProgress()`. Dua subtipe (relasi Lahan `1 — *` *ditanami*):

- **Penanaman** (tanaman biasa): `tanggal_tanam` date nullable, `populasi` int (default 0), `status` enum (`diajukan`, `disetujui`, `ditolak`, default `diajukan`).
- **BibitPohon** (bibit pohon perkebunan): `umur_bulan` int, `tinggi_bibit_cm` float, `stok_bibit` int, `status` (`diajukan`/`disetujui`/`ditolak`). Progress dihitung dari **dimensi ukuran bibit** (`tinggi_bibit_cm`), bukan tanggal. Memiliki halaman manajemen mandiri di `/dashboard/bibit-pohon` (`BibitPohonController`).

### Klasifikasi Produk (4 level)

- **Bidang**: `id` uuid, `nama_bidang` string — contoh: Pertanian, Perikanan, Peternakan.
- **SubBidang**: `id` uuid, `bidang_id` uuid FK, `nama_sub_bidang` string — contoh: Hortikultura, Tanaman Pangan, Perkebunan.
- **KategoriProduk**: `id` uuid, `sub_bidang_id` uuid FK **nullable** (lihat §3 catatan cascade), `nama_kategori` string — contoh: Cabe, Beras, Kubis.
- **JenisProduk**: `id` uuid, `type` enum (`tanaman`|`bibit_pohon`, default `tanaman`), `kategori_produk_id` uuid FK, `nama_jenis` string, `foto_url` string nullable, `durasi_panen_hari` int nullable, `pola_panen` enum (`sekali_panen`|`panen_berulang`) nullable, `interval_panen_hari` int nullable, `jumlah_interval` int nullable, `metode_perbanyakan` enum (`bibit`|`stek`|`cangkok`|`okulasi`) nullable, timestamps.

### ProdukKatalog

`id` uuid, `jenis_id` uuid FK, `kecamatan_id` uuid FK nullable, `stok` int (default 0), `harga` decimal(15,2) (default 0), `foto_url` string nullable, timestamps. Entitas etalase publik, terpisah dari Pengajuan. Mutasi CRUD divalidasi `StoreProdukKatalogRequest` / `UpdateProdukKatalogRequest` (validasi `jenis_id`, `stok >= 0`, `harga >= 0`, `kecamatan_id` opsional, `foto` opsional). Relasi `1 — *` memiliki DetailPesanan.

### Pesanan

`id` uuid, `dibuat_oleh` uuid FK ke `user`, `total_harga` decimal(15,2) (default 0), timestamps. Header transaksi pemesanan produk katalog oleh admin (`super_admin`, `admin_pusat`, `admin_chapter`). Relasi `* — 1` dibuat oleh Pengguna; `1 — *` memiliki DetailPesanan.

### DetailPesanan

`id` uuid, `pesanan_id` uuid FK ke `pesanan`, `produk_katalog_id` uuid FK ke `produk_katalog`, `jumlah` int unsigned, `harga_satuan` decimal(15,2), timestamps. Baris item produk dalam pesanan. Snapshot `harga_satuan` merekam harga produk saat transaksi dibuat. Relasi `* — 1` ke Pesanan; `* — 1` ke ProdukKatalog.

### Pengajuan (abstract)

`id` uuid, `user_id` uuid FK, `disetujuiOleh` uuid FK nullable, `tipe_pengajuan` enum, `status` enum (`diajukan`|`disetujui`|`ditolak`, default `diajukan`), `resolved_at` datetime nullable, timestamps, method `ajukan()`. Empat subtipe:

- **RequestPerubahanData** / `perubahan_data`: `data_lama` json, `data_baru` json.
- **LaporanTanam** / `laporan_tanam`: `pengajuan_id` FK nullable, `penanaman_id` uuid FK, `lahan_id` uuid FK, `tanggal_laporan` date, `foto_url` string nullable, `catatan` text nullable.
- **LaporanPanen** / `laporan_panen`: `pengajuan_id` FK nullable, `penanaman_id` uuid FK, `lahan_id` uuid FK nullable (invariant `lahan_id === penanaman.lahan_id`), `tanggal_laporan` date (indeks B-tree), `jumlah_panen` int, `foto_url` string nullable, `catatan` text nullable, `sumber_pencatatan` enum (`petani`|`admin`, default `petani`), `dicatat_oleh` uuid FK nullable ke `user`. Scope: `disetujui()`, `untukUser(User $user)`.
- **LaporanBibit** / `laporan_bibit`: `pengajuan_id` FK nullable, `bibit_id` uuid FK, `lahan_id` uuid FK, `tanggal_laporan` date, `foto_url`, `catatan`.

Relasi: Petani `1 — *` mengajukan Pengajuan; AdminChapter `1 — *` memverifikasi Pengajuan; User `1 — *` mencatat LaporanPanen (via `dicatat_oleh`). Catatan panen manual oleh admin langsung berstatus `disetujui`.

### Integrasi Eksternal

**Penanaman** bertaut ke sistem eksternal **SIGAOKMAS** (`url`, `bukaSigaokmas()`) — bukan entitas internal, hanya link/redirect keluar.

---

## 2. Enum Types

Backend memakai backed PHP string enum, dipetakan ke kolom `enum` basis data.

### `StatusPengajuan`

| Case | Value | Label |
|------|-------|-------|
| `DIAJUKAN` | `diajukan` | Diajukan |
| `DISETUJUI` | `disetujui` | Disetujui |
| `DITOLAK` | `ditolak` | Ditolak |

### `TipePengajuan`

| Case | Value | Label |
|------|-------|-------|
| `LAPORAN_PANEN` | `laporan_panen` | Laporan Panen |
| `LAPORAN_TANAM` | `laporan_tanam` | Laporan Tanam |
| `PERUBAHAN_DATA` | `perubahan_data` | Perubahan Data |

### `StatusLahan`

| Case | Value | Label |
|------|-------|-------|
| `AKTIF` | `aktif` | Aktif |
| `INAKTIF` | `inaktif` | Inaktif |
| `BELUM_VERIFIKASI` | `belum_verifikasi` | Belum Verifikasi |

### `StatusPenanaman`

| Case | Value | Label |
|------|-------|-------|
| `DIAJUKAN` | `diajukan` | Diajukan |
| `DISETUJUI` | `disetujui` | Disetujui |
| `DITOLAK` | `ditolak` | Ditolak |

### Enum Lain

| Enum | Nilai |
|------|-------|
| `SumberPencatatan` (`sumber_pencatatan`) | `petani`, `admin` |
| `TipeJenisProduk` (`type`) | `tanaman`, `bibit_pohon` |
| `PolaPanen` (`pola_panen`) | `sekali_panen`, `panen_berulang` |
| `MetodePerbanyakan` | `bibit`, `stek`, `cangkok`, `okulasi` |

---

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    chapter_pasar {
        uuid id PK
        string nama
        string foto_url "nullable"
        timestamps created_at
        timestamps updated_at
    }

    kecamatan {
        uuid id PK
        uuid chapter_pasar_id FK
        string nama
        string foto_url "nullable"
        timestamps created_at
        timestamps updated_at
    }

    user {
        uuid id PK
        string nama
        string email UK
        timestamp email_verified_at
        string password
        enum role
        string kontak
        uuid chapter_pasar_id FK
        timestamps created_at
        timestamps updated_at
    }

    lahan {
        uuid id PK
        string nama_lahan "nullable"
        uuid kecamatan_id FK
        uuid user_id FK
        float luas_lahan
        integer kapasitas "default 0"
        enum status_lahan "aktif|inaktif|belum_verifikasi, default belum_verifikasi"
        timestamps created_at
        timestamps updated_at
    }

    bidang {
        uuid id PK
        string nama_bidang
        timestamps created_at
        timestamps updated_at
    }

    sub_bidang {
        uuid id PK
        uuid bidang_id FK
        string nama_sub_bidang
        timestamps created_at
        timestamps updated_at
    }

    kategori_produk {
        uuid id PK
        uuid sub_bidang_id FK "nullable"
        string nama_kategori
        timestamps created_at
        timestamps updated_at
    }

    jenis_produk {
        uuid id PK
        enum type "tanaman|bibit_pohon, default tanaman"
        uuid kategori_produk_id FK
        string nama_jenis
        string foto_url "nullable"
        integer durasi_panen_hari "nullable"
        enum pola_panen "sekali_panen|panen_berulang, nullable"
        integer interval_panen_hari "nullable"
        integer jumlah_interval "nullable"
        enum metode_perbanyakan "bibit|stek|cangkok|okulasi, nullable"
        timestamps created_at
        timestamps updated_at
    }

    bibit_pohon {
        uuid id PK
        uuid lahan_id FK
        uuid jenis_id FK "FK to jenis_produk"
        string nama_jenis "denormalized from JenisProduk"
        enum status "diajukan|disetujui|ditolak, default diajukan"
        integer umur_bulan
        float tinggi_bibit_cm
        integer stok_bibit
        timestamps created_at
        timestamps updated_at
    }

    penanaman {
        uuid id PK
        uuid lahan_id FK
        uuid jenis_id FK "FK to jenis_produk"
        string nama_jenis "denormalized from JenisProduk"
        date tanggal_tanam
        enum status "diajukan|disetujui|ditolak, default diajukan"
        integer populasi
        timestamps created_at
        timestamps updated_at
    }

    pengajuan {
        uuid id PK
        uuid user_id FK
        uuid disetujuiOleh FK "nullable"
        enum tipe_pengajuan "laporan_panen|laporan_tanam|laporan_bibit|perubahan_data"
        enum status "diajukan|disetujui|ditolak, default diajukan"
        datetime resolved_at "nullable"
        timestamps created_at
        timestamps updated_at
    }

    laporan_panen {
        uuid id PK
        uuid pengajuan_id FK "nullable"
        uuid penanaman_id FK
        uuid lahan_id FK "nullable"
        date tanggal_laporan
        integer jumlah_panen
        string foto_url "nullable"
        text catatan "nullable"
        enum sumber_pencatatan "petani|admin, default petani"
        uuid dicatat_oleh FK "nullable"
        timestamps created_at
        timestamps updated_at
    }

    laporan_tanam {
        uuid id PK
        uuid pengajuan_id FK "nullable"
        uuid lahan_id FK
        uuid penanaman_id FK
        date tanggal_laporan
        string foto_url "nullable"
        text catatan "nullable"
        timestamps created_at
        timestamps updated_at
    }

    perubahan_data {
        uuid id PK
        uuid pengajuan_id FK
        json data_lama
        json data_baru
        timestamps created_at
        timestamps updated_at
    }

    produk_katalog {
        uuid id PK
        uuid jenis_id FK "FK to jenis_produk"
        uuid kecamatan_id FK "FK to kecamatan (nullable)"
        integer stok "default 0"
        decimal harga "default 0"
        string foto_url "nullable"
        timestamps created_at
        timestamps updated_at
    }

    pesanan {
        uuid id PK
        uuid dibuat_oleh FK "FK to user"
        decimal total_harga "default 0"
        timestamps created_at
        timestamps updated_at
    }

    detail_pesanan {
        uuid id PK
        uuid pesanan_id FK "FK to pesanan"
        uuid produk_katalog_id FK "FK to produk_katalog"
        integer jumlah
        decimal harga_satuan
        timestamps created_at
        timestamps updated_at
    }

    chapter_pasar ||--o{ kecamatan : "has many"
    chapter_pasar ||--o{ user : "has many"
    kecamatan ||--o{ lahan : "has many"
    kecamatan ||--o{ produk_katalog : "has many"
    user ||--o{ lahan : "owns many"
    user ||--o{ pengajuan : "submits many"
    user ||--o{ pesanan : "creates many"
    user ||--o{ laporan_panen : "catat (dicatat_oleh)"
    pesanan ||--o{ detail_pesanan : "has many"
    produk_katalog ||--o{ detail_pesanan : "has many"
    lahan ||--o{ penanaman : "has many"
    lahan ||--o{ laporan_panen : "has many"
    lahan ||--o{ laporan_tanam : "has many"
    bidang ||--o{ sub_bidang : "has many"
    sub_bidang ||--o{ kategori_produk : "has many"
    kategori_produk ||--o{ jenis_produk : "has many"
    jenis_produk ||--o{ penanaman : "used by"
    jenis_produk ||--o{ bibit_pohon : "used by"
    jenis_produk ||--o{ produk_katalog : "has many"
    lahan ||--o{ bibit_pohon : "has many"
    bibit_pohon ||--o{ laporan_bibit : "has many"
    penanaman ||--o{ laporan_panen : "has many"
    penanaman ||--o{ laporan_tanam : "has many"
    pengajuan ||--|| laporan_panen : "has one"
    pengajuan ||--|| laporan_tanam : "has one"
    pengajuan ||--|| laporan_bibit : "has one"
    pengajuan ||--|| perubahan_data : "has one"
```

### Hierarki Taksonomi Produk

```
Bidang (mis. "Pertanian")
  └── SubBidang (mis. "Hortikultura")
        └── KategoriProduk (mis. "Sayuran Daun")
              └── JenisProduk (mis. "Kangkung", durasi_panen_hari: 30)
                    └── ProdukKatalog (stok: integer, harga: decimal, entri katalog publik)
```

### Hierarki Geografis

```
ChapterPasar (chapter/region pasar)
  └── Kecamatan (wilayah binaan)
        └── Lahan (lahan garapan, dimiliki seorang Petani)
              └── Penanaman (siklus tanam)
```

---

## 4. Tipe TypeScript Model

> **Pindah.** Tipe TypeScript untuk frontend ada di `api/types.md` agar berkas
> ini tetap fokus pada entitas, relasi, dan enum basis data.

---

## 5. Seeder Data Awal

- `DatabaseSeeder`: Seeder utama aplikasi. Pada lingkungan production (`app()->isProduction()`), seeder ini otomatis hanya menjalankan `AdminDanChapterSeeder` (tanpa data demo petani, lahan, tanaman, panen, atau pesanan). Pada lingkungan lokal dan testing/CI, seeder menyemai data komprehensif lengkap untuk pengujian dan demo (taksonomi, pengguna, lahan, penanaman, bibit pohon, laporan bibit & panen, pesanan, dan katalog).
- `AdminDanChapterSeeder`: Seeder inisialisasi data resmi produksi (SuperAdmin Pak Fuad, AdminPusat Reyner, Chapter Ajibarang beserta 4 kecamatan binaannya, AdminChapter Pak Widodo, 31 jenis komoditas baku, 71 petani milenial, 85 lahan pertanian seluas 246.350 m², 65 penanaman aktif/bersiklus dengan total 196.524 populasi tanaman, dan 27 realisasi laporan panen per 2026-11-06). Jadwal panen mendatang tetap ada pada siklus tanam namun belum tercatat sebagai laporan hasil panen.
