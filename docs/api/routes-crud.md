---
scope: api/routes-crud
canonical-for: ["rute CRUD", "body request mutasi", "aturan validasi"]
sources: ["routes/web.php", "app/Http/Controllers/", "app/Http/Requests/"]
last-verified: 2026-11-24
max-lines: "630"
---

# Rute CRUD & Validasi

> Semua mutasi mengembalikan `redirect()->back()` + flash. Format error/flash ada di `README.md` §6. Semua ID adalah UUID.

---

## Chapter Pasar

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/chapter-pasar` | `chapter-pasar.store` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `PUT` | `/chapter-pasar/{chapter_pasar}` | `chapter-pasar.update` | Sama |
| `DELETE` | `/chapter-pasar/{chapter_pasar}` | `chapter-pasar.destroy` | Sama |

### Body Store / Update

```typescript
{
  nama: string;                      // required, max:255
  kecamatan_ids?: string[];          // opsional, tiap item UUID kecamatan valid
  admin_user_id?: string;            // opsional, UUID user valid
  foto?: File;                       // opsional (hanya store), image, mimes:jpg,jpeg,png,webp, max:2048 KB
}
```

> `store` membuat chapter, menetapkan kecamatan terpilih, dan menugaskan admin. `update` juga menyinkronkan ulang penetapan kecamatan (hapus yang tak terpilih, tambah yang terpilih).

### Foto Chapter Pasar

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/chapter-pasar/{chapter_pasar}/foto` | `chapter-pasar.foto.upload` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `DELETE` | `/chapter-pasar/{chapter_pasar}/foto` | `chapter-pasar.foto.hapus` | Sama |

```typescript
// POST body (multipart/form-data)
{ foto: File }  // required, image, mimes:jpg,jpeg,png,webp, max:2048 KB
```

> Foto disimpan ke `storage/app/public/chapter-pasar/{id}/foto.webp`. Nilai yang disimpan ke kolom `foto_url` adalah URL publik hasil `Storage::url()`. File lama dihapus otomatis saat unggah baru. File juga dihapus saat entitas dihapus via `destroy`.

---

## Kecamatan

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/kecamatan` | `kecamatan.store` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `PUT` | `/kecamatan/{kecamatan}` | `kecamatan.update` | Sama |
| `DELETE` | `/kecamatan/{kecamatan}` | `kecamatan.destroy` | Sama |

### Body Store / Update

```typescript
{
  nama: string;                // required, max:255
  chapter_pasar_id: string;    // required, UUID chapter_pasar valid
  foto?: File;                 // opsional (hanya store), image, mimes:jpg,jpeg,png,webp, max:2048 KB
}
```

### Foto Kecamatan

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/kecamatan/{kecamatan}/foto` | `kecamatan.foto.upload` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `DELETE` | `/kecamatan/{kecamatan}/foto` | `kecamatan.foto.hapus` | Sama |

```typescript
// POST body (multipart/form-data)
{ foto: File }  // required, image, mimes:jpg,jpeg,png,webp, max:2048 KB
```

> Foto disimpan ke `storage/app/public/kecamatan/{id}/foto.webp`. File lama dihapus otomatis. Perhatian: cascade delete dari ChapterPasar ke Kecamatan **tidak** memicu event `deleting`; file foto kecamatan perlu dihapus manual atau via observer bila cascade diperlukan.

---

## Lahan

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/lahan` | `lahan.store` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `PUT` | `/lahan/{lahan}` | `lahan.update` | Sama |
| `DELETE` | `/lahan/{lahan}` | `lahan.destroy` | Sama |

### Body Store / Update

```typescript
{
  nama_lahan?: string;         // nullable, max:255
  kecamatan_id: string;        // required, UUID kecamatan valid
  user_id: string;             // required, UUID user valid
  luas_lahan: number;          // required, numeric, min:0.01
  kapasitas?: number;          // nullable, integer, min:0
  status_lahan?: 'aktif' | 'inaktif' | 'belum_verifikasi';  // nullable, default 'belum_verifikasi'
}
```

---

## Siklus Tanam (Penanaman)

Halaman daftar dilayani `GET /dashboard/siklus-tanam`. Tiga rute berikut hanya untuk mutasi.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/siklus-tanam` | `siklus-tanam.store` | `auth`, `verified` |
| `PUT` | `/siklus-tanam/{penanaman}` | `siklus-tanam.update` | `auth`, `verified` |
| `DELETE` | `/siklus-tanam/{penanaman}` | `siklus-tanam.destroy` | `auth`, `verified` |

> [!NOTE]
> Parameter rute tetap `{penanaman}` karena mengikat model `Penanaman`. Tabel `penanaman`, model `Penanaman`, enum `StatusPenanaman`, dan relasi Eloquent tidak berubah; hanya URL, nama rute, dan nama controller memakai istilah antarmuka `siklus-tanam`.

### Body Store

```typescript
{
  lahan_id: string;          // required, exists:lahan,id
  jenis_id: string;          // required, exists:jenis_produk,id
  nama_jenis: string;        // required, max:255 (auto-fill dari jenis_id bila kosong)
  tanggal_tanam: string;     // required, date (YYYY-MM-DD)
  status?: string;           // opsional, in: diajukan|disetujui|ditolak
  populasi: number;          // required, integer, min:1
}
```

> [!IMPORTANT]
> **Perubahan nama field:** FK ke `jenis_produk` kini `jenis_id` (dulu `jenis_produk_id`). Field nama denormalisasi kini `nama_jenis` (dulu `nama_produk`). Field enum baru `status` (memakai `StatusPenanaman`) melacak status persetujuan penanaman.

> [!IMPORTANT]
> **Otorisasi:** Petani hanya boleh membuat penanaman pada lahan miliknya sendiri. Admin (kelolaChapter) boleh pada lahan mana pun.

### Body Update

Field sama dengan Store.

---

## Bibit Pohon

Baris bibit pohon tampil sebagai seksi `bibit` pada halaman yang sama dengan siklus tanam (`GET /dashboard/siklus-tanam?seksi=bibit`). Tiga rute berikut hanya untuk mutasi.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/bibit-pohon` | `bibit-pohon.store` | `auth`, `verified` |
| `PUT` | `/bibit-pohon/{bibitPohon}` | `bibit-pohon.update` | `auth`, `verified` |
| `DELETE` | `/bibit-pohon/{bibitPohon}` | `bibit-pohon.destroy` | `auth`, `verified` |

### Body Store / Update

```typescript
{
  lahan_id: string;          // required, exists:lahan,id
  jenis_id: string;          // required, harus jenis_produk dengan type = bibit_pohon
  nama_jenis: string;        // required, max:255
  umur_bulan: number;        // required, integer, min:0
  tinggi_bibit_cm: number;   // required, numeric, min:0
  stok_bibit: number;        // required, integer, min:0
}
```

> [!IMPORTANT]
> **Otorisasi & Kebijakan Akses:** Lahan harus berstatus `aktif`.
>
> - **Petani Mitra:** Bersifat *report-only* — dilarang melakukan `store`, `update`, dan `destroy` secara langsung (HTTP 403). Petani hanya dapat mengirimkan catatan kondisi bibit melalui formulir `pengajuan.laporan-bibit`.
> - **Admin Chapter:** Berwenang melakukan `store` dan `update` hanya untuk lahan di kecamatan dalam chapter-nya; **dilarang menghapus** (`destroy` HTTP 403).
> - **Admin Pusat & Super Admin:** Berwenang penuh melakukan `store`, `update`, dan `destroy` (penghapusan) se-kabupaten.
> - `jenis_id` bertipe `tanaman` ditolak karena jenis tanaman tidak punya `metode_perbanyakan` dan progresnya memakai persen. Bibit yang disimpan admin langsung berstatus `disetujui`.

---

## Admin

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/admin` | `admin.store` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `PUT` | `/admin/{admin}` | `admin.update` | Sama |
| `DELETE` | `/admin/{admin}` | `admin.destroy` | Sama |

> [!WARNING]
> Semua operasi admin juga memeriksa `$user->kelolaAkunAdmin()` yang mensyaratkan peran `super_admin`. Middleware rute mengizinkan `admin_pusat` tetapi controller akan **abort 403** kecuali pemanggil `super_admin`.

### Body Store

```typescript
{
  nama: string;                    // required, max:255
  email: string;                   // required, unique di tabel user
  password: string;                // required, min:8
  role: 'super_admin' | 'admin_pusat' | 'admin_chapter';  // required
  chapter_pasar_id?: string;       // nullable, required bila role=admin_chapter
  kontak?: string;                 // nullable, max:50
}
```

### Body Update

Sama dengan Store, kecuali:

- Cek `email` unique mengabaikan user saat ini
- `password` **nullable** (hanya diperbarui bila diisi)

> [!CAUTION]
> `super_admin` **tidak dapat menghapus akunnya sendiri** (backend mengembalikan flash error: `"Tidak dapat menghapus akun Anda sendiri."`), serta **tidak dapat mengubah peran akunnya sendiri** demi mencegah pencabutan hak akses tak sengaja (backend mengembalikan flash error: `"Tidak dapat mengubah peran akun Anda sendiri."`). Drawer formulir mengunci pilihan peran saat pengguna menyunting akunnya sendiri.

---

## Petani (Registrasi Petani Mitra)

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/petani/register` | `petani.register` | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| `PUT` | `/petani/{petani}` | `petani.update` | Sama |
| `DELETE` | `/petani/{petani}` | `petani.destroy` | Sama |

### Body Store

```typescript
{
  nama: string;                 // required, max:255
  email: string;                // required, unique di tabel user
  password: string;             // required, min:8
  password_confirmation: string; // required, harus cocok dengan password
  kontak?: string;              // nullable, max:50
  chapter_pasar_id?: string;    // required untuk super_admin/admin_pusat
}
```

> [!NOTE]
> Bila `admin_chapter` meregistrasi petani, `chapter_pasar_id` **otomatis ditetapkan** dari chapter admin tersebut. Untuk `super_admin` atau `admin_pusat`, field ini required.

### Body Update

```typescript
{
  nama: string;
  email: string;
  password?: string;           // nullable, hanya diperbarui bila diisi
  kontak?: string;
  chapter_pasar_id?: string;
}
```

---

## Bidang

Halaman daftar dilayani `GET /dashboard/bidang`.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/dashboard/bidang` | `bidang.index` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `POST` | `/bidang` | `bidang.store` | Sama |
| `PUT` | `/bidang/{bidang}` | `bidang.update` | Sama |
| `DELETE` | `/bidang/{bidang}` | `bidang.destroy` | Sama |

### Prop Halaman Daftar

```typescript
{
  bidang: Array<{
    id: string;
    nama_bidang: string;
    total_sub_bidang: number;
    total_kategori: number;    // jumlah kategori produk di seluruh sub bidang
    total_jenis: number;       // jumlah jenis produk di seluruh kategori
    created_at: string;        // 'd M Y' atau '-'
    sub_bidang: SubBidang[];   // dengan kategoriProduk.jenisProduk
  }>;
  stats: {
    total_bidang: number;
    total_sub_bidang: number;
    total_kategori: number;
    total_jenis: number;
  };
}
```

### Body Store / Update

```typescript
{
  nama_bidang: string;   // required, max:255
}
```

> Otorisasi: `kelolaWilayah()` → `super_admin` atau `admin_pusat`.

---

## Sub Bidang

Halaman daftar dilayani `GET /dashboard/sub-bidang`.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/dashboard/sub-bidang` | `sub-bidang.index` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `POST` | `/sub-bidang` | `sub-bidang.store` | Sama |
| `PUT` | `/sub-bidang/{sub_bidang}` | `sub-bidang.update` | Sama |
| `DELETE` | `/sub-bidang/{sub_bidang}` | `sub-bidang.destroy` | Sama |

### Prop Halaman (`GET /dashboard/sub-bidang`)

```typescript
{
  subBidang: {
    id: string;
    bidang_id: string;
    nama_sub_bidang: string;
    created_at: string;         // "d M Y"
    bidang: Bidang;
    kategori_produk_count: number;
    total_kategori: number;
    total_jenis: number;
    kategori_produk: {
      id: string;
      sub_bidang_id: string;
      nama_kategori: string;
      total_jenis: number;
    }[];
  }[];
  bidangs: Bidang[];            // master daftar seluruh bidang
  stats: {
    total_sub_bidang: number;
    total_bidang: number;
    total_kategori: number;
    total_jenis: number;
  };
}
```

### Body Store / Update

```typescript
{
  bidang_id: string;         // required, uuid, exists:bidang,id
  nama_sub_bidang: string;   // required, max:255
}
```

> Otorisasi: `kelolaWilayah()` → `super_admin` atau `admin_pusat`.

---

## Kategori Produk

Halaman daftar dilayani `GET /dashboard/kategori-produk`.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/dashboard/kategori-produk` | `kategori-produk.index` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `POST` | `/kategori-produk` | `kategori-produk.store` | Sama |
| `PUT` | `/kategori-produk/{kategori_produk}` | `kategori-produk.update` | Sama |
| `DELETE` | `/kategori-produk/{kategori_produk}` | `kategori-produk.destroy` | Sama |

### Prop Halaman (`GET /dashboard/kategori-produk`)

```typescript
{
  kategoriProduk: {
    id: string;
    sub_bidang_id: string | null;
    nama_kategori: string;
    created_at: string;              // "d M Y"
    sub_bidang: SubBidang | null;    // dengan bidang
    jenis_produk_count: number;
    total_jenis: number;
    total_tanaman: number;
    total_bibit: number;
    total_siklus_aktif: number;
    total_jenis_berproduksi: number;
    total_produk_katalog: number;
    rata_durasi_hari: number | null;
    min_durasi_hari: number | null;
    max_durasi_hari: number | null;
    jenis_produk: {
      id: string;
      kategori_produk_id: string;
      nama_jenis: string;
      type: 'tanaman' | 'bibit_pohon';
      durasi_panen_hari: number | null;
      pola_panen: 'sekali_panen' | 'panen_berulang' | null;
      metode_perbanyakan: 'bibit' | 'stek' | 'cangkok' | 'okulasi' | null;
      total_siklus_aktif: number;
      total_produk_katalog: number;
    }[];
  }[];
  subBidang: SubBidang[];            // master daftar sub bidang (dengan bidang)
  bidangs: Bidang[];                 // master daftar seluruh bidang
  stats: {
    total_kategori: number;
    total_sub_bidang: number;
    total_jenis: number;
    total_siklus_aktif: number;
    total_produk_katalog: number;
    total_tanpa_jenis: number;
  };
}
```

### Body Store / Update

```typescript
{
  sub_bidang_id: string;      // required, uuid, exists:sub_bidang,id
  nama_kategori: string;      // required, max:255
}
```

> Otorisasi: `kelolaWilayah()` → `super_admin` atau `admin_pusat`.

---

## Jenis Produk

Halaman daftar dilayani `GET /dashboard/jenis-produk`.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/dashboard/jenis-produk` | `jenis-produk.index` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `POST` | `/jenis-produk` | `jenis-produk.store` | Sama |
| `PUT` | `/jenis-produk/{jenis_produk}` | `jenis-produk.update` | Sama |
| `DELETE` | `/jenis-produk/{jenis_produk}` | `jenis-produk.destroy` | Sama |

### Body Store / Update

Field bergantung pada `type`. Subtipe tidak dapat dikonversi, sehingga `type` diabaikan saat update.

```typescript
{
  type: 'tanaman' | 'bibit_pohon';   // required, enum TipeJenisProduk
  kategori_produk_id: string;        // required, exists:kategori_produk,id
  nama_jenis: string;                // required, max:255
  foto?: File;                       // opsional (hanya store), image, mimes:jpg,jpeg,png,webp, max:2048 KB

  // Wajib bila type = 'tanaman', dilarang bila type = 'bibit_pohon'
  durasi_panen_hari?: number;        // integer, min:1
  pola_panen?: 'sekali_panen' | 'panen_berulang';

  // Hanya bila pola_panen = 'panen_berulang'
  interval_panen_hari?: number;
  jumlah_interval?: number;

  // Wajib bila type = 'bibit_pohon'
  metode_perbanyakan?: string;       // enum MetodePerbanyakan
  umur_bulan?: number;
  tinggi_bibit_cm?: number;
  stok_bibit?: number;
}
```

> Otorisasi: `kelolaWilayah()` → `super_admin` atau `admin_pusat`.

### Foto Jenis Produk

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/jenis-produk/{jenis_produk}/foto` | `jenis-produk.foto.upload` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `DELETE` | `/jenis-produk/{jenis_produk}/foto` | `jenis-produk.foto.hapus` | Sama |

```typescript
// POST body (multipart/form-data)
{ foto: File }  // required, image, mimes:jpg,jpeg,png,webp, max:2048 KB
```

> Foto disimpan ke `storage/app/public/jenis-produk/{id}/foto.webp`. Berlaku untuk kedua subtipe STI (`tanaman` & `bibit_pohon`). `foto_url` disertakan dalam prop yang dikirim oleh `JenisProdukController@index`.

---

## Produk Katalog

Halaman daftar dilayani `GET /dashboard/produk-katalog` (lihat `routes-dashboard.md`). Endpoint mutasi memakai `{produkKatalog}` (parameter `katalog`).

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/katalog` | `katalog.store` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `PUT` | `/katalog/{produkKatalog}` | `katalog.update` | Sama |
| `DELETE` | `/katalog/{produkKatalog}` | `katalog.destroy` | Sama |

### Body Store

```typescript
{
  jenis_id: string;          // required, uuid, exists:jenis_produk,id
  kecamatan_id?: string;     // nullable, uuid, exists:kecamatan,id
  stok: number;              // required, integer, min:0
  harga: number;             // required, numeric, min:0
  foto?: File;               // opsional (hanya store), image, mimes:jpg,jpeg,png,webp, max:2048 KB
}
```

### Body Update

`kecamatan_id` boleh `sometimes nullable`; `stok` required; `harga` required; `jenis_id` `sometimes required`.

> Otorisasi: `kelolaWilayah()` → `super_admin` atau `admin_pusat` (via `StoreProdukKatalogRequest`/`UpdateProdukKatalogRequest`).

### Foto Produk Katalog

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/katalog/{produkKatalog}/foto` | `katalog.foto.upload` | `auth`, `verified`, `role:super_admin,admin_pusat` |
| `DELETE` | `/katalog/{produkKatalog}/foto` | `katalog.foto.hapus` | Sama |

```typescript
// POST body (multipart/form-data)
{ foto: File }  // required, image, mimes:jpg,jpeg,png,webp, max:2048 KB
```

> Foto disimpan ke `storage/app/public/produk-katalog/{id}/foto.webp`. File lama dihapus otomatis saat unggah baru. File juga dihapus saat entitas dihapus via `destroy`.

> [!NOTE]
> Rute mutasi memakai prefix `/katalog`, sedangkan halaman daftarnya `/dashboard/produk-katalog`. Nama rute `katalog.index`/`katalog.show` dipegang halaman publik (`routes-public.md`); nama rute mutasi adalah `katalog.store`/`update`/`destroy`.

---

## Pesanan

Halaman daftar dilayani `GET /dashboard/pesanan` (lihat `routes-dashboard.md`). Transaksi pesanan memvalidasi stok dengan penguncian database (`lockForUpdate()`), merekam snapshot harga satuan, dan mengurangi stok produk katalog secara atomik di dalam transaksi basis data.

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/pesanan` | `pesanan.store` | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` |
| `GET` | `/pesanan/{pesanan}` | `pesanan.show` | Sama |

### Body Store

```typescript
{
  items: Array<{
    produk_katalog_id: string; // required, uuid, exists:produk_katalog,id
    jumlah: number;            // required, integer, min:1
  }>;
}
```

> Otorisasi: `buatPesanan()` → `super_admin`, `admin_pusat`, `admin_chapter` (via `StorePesananRequest`). Petani dilarang membuat pesanan (HTTP 403).
> Endpoint `GET /pesanan/{pesanan}` mengembalikan `JsonResponse` berisi model Pesanan lengkap dengan relasi `pembuat`, `detailPesanan.produkKatalog.jenisProduk`, dan `detailPesanan.produkKatalog.kecamatan`.

---

## Foto Profil Pengguna

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `POST` | `/settings/profile/foto` | `profile.foto.upload` | `auth`, `verified` |
| `DELETE` | `/settings/profile/foto` | `profile.foto.hapus` | `auth`, `verified` |

### Body Upload Foto

```typescript
{
  foto: File; // required, image (jpg, jpeg, png, webp), max: 2048 KB
}
```

> Hapus foto profil (`DELETE /settings/profile/foto`) tidak memerlukan body request.

---

## Ringkasan Aturan Validasi

| Field | Aturan |
|-------|-------|
| `nama` / `name` | `required \| string \| max:255` |
| `email` | `required \| string \| email \| max:255 \| unique:user` |
| `password` (create) | `required \| string \| min:8 \| confirmed` |
| `password` (update) | `nullable \| string \| min:8` |
| `kontak` | `nullable \| string \| max:50` |
| FK UUID | `required \| string \| exists:{table},id` |
| `nama_lahan` | `nullable \| string \| max:255` |
| `luas_lahan` | `required \| numeric \| min:0.01` |
| `kapasitas` | `nullable \| integer \| min:0` |
| `status_lahan` | `nullable \| in:aktif,inaktif,belum_verifikasi` |
| `jenis_id` | `required \| string \| exists:jenis_produk,id` |
| `nama_jenis` | `required \| string \| max:255` |
| `status` (penanaman) | `sometimes \| in:diajukan,disetujui,ditolak` |
| `populasi` | `required \| integer \| min:1` |
| `tanggal_tanam` | `required \| date` |
| `tanggal_laporan` | `required \| date` (laporan_tanam), `nullable \| date` (laporan_panen) |
| `durasi_panen_hari` | `required \| integer \| min:1` |
| `jumlah_panen` | `required \| numeric \| min:0.01` |
| `foto_url` | `nullable \| string \| url \| max:2048` |
| `foto` (store) | `nullable \| image \| mimes:jpg,jpeg,png,webp \| max:2048` |
| `foto` (upload) | `required \| image \| mimes:jpg,jpeg,png,webp \| max:2048` |
| `catatan` | `nullable \| string \| max:1000` |
| `role` (admin) | `required \| in:super_admin,admin_pusat,admin_chapter` |
| `harga` (katalog) | `required \| numeric \| min:0` |
| `items` (pesanan) | `required \| array \| min:1` |
| `items.*.produk_katalog_id` | `required \| string \| uuid \| exists:produk_katalog,id` |
| `items.*.jumlah` | `required \| integer \| min:1` |
