---
scope: api/routes-public
canonical-for: ["rute publik: beranda, katalog, statistik, sigaokmas"]
sources: ["routes/web.php", "app/Http/Controllers/KatalogProdukController.php", "app/Http/Controllers/StatistikController.php", "app/Http/Requests/StatistikRequest.php", "app/Http/Controllers/SiklusTanamController.php"]
last-verified: 2026-11-26
---

# Rute Publik

Rute yang dapat diakses tanpa login. Untuk konteks API umum lihat `README.md`; untuk skema lihat `../DOMAIN_MODEL.md`.

---

## `GET /` — Beranda / Welcome Page

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `home` |
| **Middleware** | Tidak ada |
| **Controller** | `KatalogProdukController@beranda` |
| **Halaman Inertia** | `welcome` |
| **Prop** | `produkUnggulan: ProdukKatalog[]` (4 jenis produk dengan stok terbesar untuk etalase; atribut `harga` disembunyikan via `makeHidden('harga')`), `stats: { total_petani: number, total_panen_raya: number }` (metrik data asli jumlah petani mitra dan realisasi panen raya yang disetujui) |

---

## `GET /katalog` — Katalog Produk (Publik)

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `katalog.index` |
| **Middleware** | Tidak ada |
| **Controller** | `KatalogProdukController@index` |
| **Halaman Inertia** | `katalog/index` |

> [!IMPORTANT]
> Katalog kini membaca model `ProdukKatalog` (bukan `Penanaman` langsung). Setiap `ProdukKatalog` terhubung ke satu `JenisProduk` via `jenis_id`. Seluruh endpoint katalog publik menyembunyikan atribut `harga` (`makeHidden('harga')`) agar harga internal tidak terekspos ke publik.

### Query Parameter (Filter)

| Param | Tipe | Deskripsi |
|-------|------|-------------|
| `chapter_pasar_id` | `uuid` | Filter chapter pasar (via relasi kecamatan) |
| `kecamatan_id` | `uuid` | Filter kecamatan |
| `bidang_id` | `uuid` | Filter bidang (tingkat 1), via `subBidang.bidang_id` |
| `sub_bidang_id` | `uuid` | Filter sub bidang (tingkat 2), via `kategoriProduk.sub_bidang_id` |
| `kategori_produk_id` | `uuid` | Filter kategori produk (tingkat 3) |
| `jenis_id` | `uuid` | Filter jenis produk (tingkat 4) |
| `search` | `string` | Cari berdasarkan `nama_jenis` |

### Prop Halaman

```typescript
{
  produk: ProdukKatalog[];       // dengan jenisProduk.kategoriProduk.subBidang.bidang, kecamatan.chapterPasar (atribut harga disembunyikan via makeHidden('harga'))
  chapterPasar: ChapterPasar[];  // dengan kecamatan[]
  bidang: Bidang[];              // dengan subBidang.kategoriProduk.jenisProduk
  filters: {
    chapter_pasar_id?: string;
    kecamatan_id?: string;
    bidang_id?: string;
    sub_bidang_id?: string;
    kategori_produk_id?: string;
    jenis_id?: string;
    search?: string;
  };
}
```

---

## `GET /katalog/{produkKatalog}` — Detail Produk (Publik)

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `katalog.show` |
| **Middleware** | Tidak ada |
| **Controller** | `KatalogProdukController@show` |
| **Halaman Inertia** | `katalog/show` |
| **Parameter Rute** | `produkKatalog` — UUID record `ProdukKatalog` |

### Prop Halaman

```typescript
{
  produk: {
    id: string;
    jenis_id: string;
    stok: number;
    // Catatan: atribut `harga` disembunyikan pada respon publik via makeHidden('harga')
    created_at: string;
    updated_at: string;
    jenis_produk: {
      id: string;
      nama_jenis: string;
      durasi_panen_hari: number | null;
      kategori_produk: {
        id: string;
        nama_kategori: string;
        sub_bidang: SubBidang;
      };
    };
  };
  panenTerdekat: {
    tanggal: string;   // ISO YYYY-MM-DD paling dekat (>= hari ini) dari siklus tanam disetujui sesuai jenis_id & kecamatan_id (atau seluruh wilayah jika kecamatan_id null); null jika kosong/bibit pohon
    sisa_hari: number; // selisih hari dari hari ini (0 = hari ini)
  } | null;
  produkDaerahLain: ProdukKatalog[]; // maks 4 produk ber-jenis_id sama dari kecamatan berbeda (atribut harga disembunyikan via makeHidden('harga'))
  terkait: ProdukKatalog[]; // maks 4 produk jenis lain dalam kategori sama (jenis_id berbeda, atribut harga disembunyikan via makeHidden('harga'))
}
```

---

## `GET /statistik` — Statistik Publik

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `statistik.index` |
| **Middleware** | Tidak ada |
| **Controller** | `StatistikController@index` |
| **Validasi** | `App\Http\Requests\StatistikRequest` |
| **Halaman Inertia** | `statistik/index` |
| **Service** | `App\Services\StatistikPublikService` (hasil di-cache 5 menit) |

### Query Parameter

| Param | Tipe | Deskripsi |
|-------|------|-------------|
| `tahun` | `integer` | Tahun periode, dari tahun terawal yang tersedia (`tahunTersedia`) s.d. tahun berjalan. Bawaan: tahun berjalan |
| `bulan` | `integer` | Bulan periode, 1–12. Bawaan: bulan berjalan |

Nilai kosong atau tidak sah **diabaikan** (jatuh ke bawaan, tanpa redirect atau galat validasi); parameter sah lainnya tetap dipakai.

### Prop Halaman

Kontrak lengkap: `resources/js/types/statistik.ts`.

```typescript
{
  ringkasan: {                   // potret terkini
    luas_lahan_aktif_m2: number;
    jumlah_petak_aktif: number;
    total_petani: number;
    jumlah_kecamatan_petani: number;
  };
  jenisProdukTeratas: {          // maksimal 10 jenis produk pada bulan terpilih (laporan panen disetujui)
    total_kg: number;
    lainnya_kg: number;
    items: { peringkat: number; jenis_id: string; nama_jenis: string; total_kg: number; persen: number }[];
  };
  filters: { tahun: number; bulan: number };
  tahunTersedia: number[];       // menurun, dari laporan panen disetujui tertua s.d. tahun berjalan
}
```

> Catatan: layanan statistik publik masih menghitung `total_panen_kg`, tetapi kartu `Total Panen` sudah dihapus dari halaman. Kolom itu tidak lagi menjadi bagian dari `RingkasanStatistik` di frontend.

---

## `GET /sigaokmas` — Redirect Eksternal SIGAOKMAS

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | `sigaokmas` |
| **Middleware** | **Tidak ada (publik)** |
| **Controller** | `SiklusTanamController@sigaokmas` |

Mengalihkan ke URL SIGAOKMAS eksternal yang dikonfigurasi di `config/services.php` (default: `https://sigaokmas.banyumaskab.go.id`) melalui service `App\Services\Sigaokmas` (`bukaSigaokmas()`).

> [!NOTE]
> Rute ini **publik** (di luar grup `auth`/`verified`) karena tautan harga pasar dipakai pengunjung katalog yang belum login. Ini bukan data yang disinkronkan — hanya tautan/redirect keluar.

---

## `Route::fallback` — Halaman 404 Not Found

| Aspek | Detail |
|--------|--------|
| **Nama Rute** | Tidak ada (fallback catch-all) |
| **Middleware** | `web` |
| **Handler** | Closure fallback di `routes/web.php` & exception handler `bootstrap/app.php` |
| **Halaman Inertia** | `error-404` |
| **Prop** | `status: number` (404) |

Menangani URL yang tidak terdaftar di sistem. Mengembalikan response HTTP 404 dengan halaman standalone modern bertema AgTech Figma. Bila request berupa JSON/API (`$request->is('api/*') || $request->expectsJson()`), handler mengembalikan response JSON 404 standar tanpa me-render Inertia.
