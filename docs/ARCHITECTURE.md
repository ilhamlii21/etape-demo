---
scope: architecture
canonical-for: ["stack & versi", "struktur folder", "layer arsitektur", "logika bisnis", "gotchas"]
sources: ["composer.json", "package.json", "routes/web.php", "app/Models/Penanaman.php"]
last-verified: 2026-11-13
---

# Arsitektur & Gotchas

> Berkas kanonik untuk stack, struktur, dan jebakan teknis. Skema data di `DOMAIN_MODEL.md`; rute di `api/`.

## 1. Stack (terverifikasi dari manifest)

| Lapisan | Teknologi | Versi |
|---|---|---|
| Bahasa backend | PHP | `^8.3` |
| Framework | Laravel | `^13.30.0` |
| ORM | Eloquent | — |
| Binding frontend | Inertia.js | `inertiajs/inertia-laravel ^3.0` |
| Auth | Laravel Fortify + Passkeys | `fortify ^1.37.2` |
| Routing generator | Laravel Wayfinder | `wayfinder ^0.1.14` |
| Frontend | React 19 + TypeScript | — |
| Styling | Tailwind CSS v4 | — |
| Builder | Vite | — |
| Basis data | MySQL 8 | `DB_CONNECTION=mysql` |

Arsitektur: backend Laravel **monolitik MVC** melayani SPA React berbasis Inertia.js. Tidak ada REST API (kecuali `GET /dashboard/global-search` dan `GET /pesanan/{pesanan}`).

## 2. Struktur Folder

| Path | Isi |
|---|---|
| `app/Actions/` | Action class (termasuk `Fortify/`) |
| `app/Http/Controllers/` | Controller (termasuk `Settings/`) |
| `app/Http/Requests/` | Form Request (validasi) |
| `app/Http/Middleware/` | Middleware (`RoleMiddleware`) |
| `app/Models/` | Model Eloquent |
| `app/Policies/` | Policy otorisasi (`PenanamanPolicy`, `BibitPohonPolicy`) |
| `app/Services/` | Service kustom (`GlobalSearchService`, `Sigaokmas`, `FotoService`) |
| `app/Enums/` | Backed PHP string enum |
| `resources/js/pages/` | Halaman Inertia |
| `resources/js/components/` | Komponen UI (`ui/`, `dashboard/`, `katalog/`, `landing/`) |
| `resources/js/constants/` | Sumber kosakata kode (`statuses.ts`, `roles.ts`, `params.ts`, `entity-links.ts`) |
| `resources/js/hooks/` | Custom React hooks (`useDashboardParams`, `useDrawerHistory`, `useAppearance`, dll.) |
| `resources/js/layouts/` | Layout (`app/`, `auth/`, `settings/`) |
| `database/migrations/` | Migrasi basis data |
| `tests/Feature/`, `tests/Unit/` | Tes Pest/PHPUnit |
| `docs/` | Dokumentasi (lihat `INDEX.md`) |

## 3. Alur Request

```
React Page → Inertia Visit (router.post/put/delete)
  → routes/web.php
  → Middleware (auth, verified, role)
  → Controller
  → FormRequest (validasi) + Service + Model
  → Inertia::render / redirect()->back()->with('flash')
  → React Page (prop baru)
```

## 4. Logika Bisnis

### Perhitungan Progres Tanam (`hitungProgress`)

Model `Penanaman` menghitung progres tanam-ke-panen sebagai persentase:

```
progress = (hari_sejak_tanam / durasi_panen_hari) * 100
```

- Mengembalikan `0` bila `tanggal_tanam` null atau di masa depan.
- Mengembalikan `0` bila `durasi_panen_hari` <= 0.
- Dibatasi (capped) `100%`.
- Dipakai menentukan `status_stok`: `>= 100` → `"Tersedia"`, selain itu `"Menunggu Panen"`.

Untuk `pola_panen` berulang: gunakan `interval_panen_hari` untuk estimasi panen berikutnya dan batasi siklus berdasarkan `jumlah_interval` (bila siklus melampaui `jumlah_interval`, estimasi panen berikutnya mengembalikan `null` dan progress bernilai `100.0%`).

Progres `BibitPohon` dihitung dari dimensi ukuran bibit (`tinggi_bibit_cm`), **bukan** tanggal.

### Badge Hitung Mundur Panen

| Kondisi | Badge |
|-----------|-------|
| <= 0 hari tersisa | `"Siap Panen"` |
| 1–7 hari tersisa | `"H-{n} Panen"` |
| > 7 hari tersisa | `"{n} Hari Lagi"` |

### Perhitungan Stok

- Total stok dihitung dari `LaporanPanen.jumlah_panen` yang **disetujui**, dalam **kilogram** (integer).
- Ditampilkan dalam **ton** di dashboard Super Admin: `totalStokKg / 1000`.
- Tampilan stok per produk: `> 1000 Kg` → ditampilkan sebagai Ton, selain itu Kg.

## 5. Gotchas (Jebakan Penting)

- **Unggah Gambar & Storage:** Menggunakan disk `public` (`storage/app/public/`, symlink `public/storage/`). Konfigurasi default pada `.env.example` harus menggunakan `FILESYSTEM_DISK=public` agar sesuai dengan mekanisme penyimpanan file aplikasi. Konvensi direktori: `profil/{user_id}/foto.webp` (satu-satunya pemakai saat ini, lewat `ProfileController`); `chapter-pasar/{id}/`, `kecamatan/{id}/`, `jenis-produk/{id}/` baru rencana dan belum ada kode yang menulis ke sana. Manajemen file dikelola terpusat oleh `App\Services\FotoService` dengan konversi otomatis ke format WebP (kualitas kompresi 60%).
  - **Cache peramban:** `FotoService` selalu menulis ke nama berkas yang sama, sehingga `foto_url` tidak berubah setelah foto diganti. Frontend wajib memakai `fotoProfilUrl()` (`resources/js/lib/utils.ts`) yang menambahkan `?v={updated_at}`.
  - **Frontend:** form foto profil ada di `resources/js/components/profile-photo-form.tsx` (pilih & pratinjau → `Simpan Foto`; hapus lewat modal konfirmasi), memakai `ImageUpload` dan mengirim multipart (`forceFormData`).
- **Tumpukan Navigasi Drawer (`useDrawerHistory`):** Alur buka drawer dari rincian ke ubah data (*View -> Edit -> Back -> View*) wajib mengelola tumpukan riwayat via hook `useDrawerHistory<T>()`. Pemanggilan `openEdit(item, true)` mencatat entitas sebelumnya sehingga aksi pembatalan atau tombol kembali (`<` / `onBack`) pada drawer form memulihkan drawer rincian tanpa memutus konteks peninjauan pengguna.

- **Penanganan Error 404 (Not Found):** Permintaan web untuk rute yang tidak terdaftar ditangani terpadu melalui `Route::fallback` di `routes/web.php` dan exception callback di `bootstrap/app.php` yang me-render halaman Inertia standalone `resources/js/pages/error-404.tsx` berstatus HTTP 404. Permintaan JSON / API (`$request->is('api/*') || $request->expectsJson()`) dikecualikan dan tetap mengembalikan respons JSON 404.
- **Autentikasi** memakai Laravel Fortify dengan integrasi Passkey (`@laravel/passkeys`); hindari mengubah autentikasi inti tanpa memeriksa konfigurasi Fortify.
- **Wayfinder** aktif via `@laravel/vite-plugin-wayfinder` dan `laravel/wayfinder`; tipe rute dihasilkan saat build.
- **Inertia DevTools** menyimpan status debugging di `storage/inertia-devtools/`.
- **Pengajuan bersifat staged approval** — jangan tulis ke tabel final sebelum status disetujui admin (lihat `ROLES_WORKFLOW.md`).
- **Registrasi berjenjang** sesuai hierarki role — role rendah dilarang meregistrasi role setara/lebih tinggi.
- **SIGAOKMAS** adalah tautan keluar eksternal, bukan data yang disinkronkan. Konfigurasi URL diarahkan via `config('services.sigaokmas.url')` / `.env` (`SIGAOKMAS_URL`, default: `https://sigaokmas.banyumaskab.go.id`).
- **Lahan memiliki status** (`aktif`, `inaktif`, `belum_verifikasi`). Operasi penanaman harus memperhatikan validasi status lahan.
- **ProdukKatalog** terpisah dari `Penanaman`; mutasi CRUD divalidasi `StoreProdukKatalogRequest` & `UpdateProdukKatalogRequest` (hak akses: `SuperAdmin` & `AdminPusat`).
- **`kelompok_tani`** pada role Petani nullable.

### Perilaku Cascade Delete

| Induk | Anak yang ter-cascade |
|--------|--------------------------|
| `chapter_pasar` | `kecamatan` → `lahan` → `penanaman` |
| `user` | `lahan` → `penanaman`, `pengajuan` → `laporan_panen`/`laporan_tanam`/`laporan_bibit`/`perubahan_data`, `pesanan` → `detail_pesanan` |
| `bidang` | `sub_bidang` (rantai berhenti di sini — lihat catatan) |
| `pengajuan` | `laporan_panen`, `laporan_tanam`, `laporan_bibit`, `perubahan_data` |
| `penanaman` | `laporan_panen`, `laporan_tanam` |
| `bibit_pohon` | `laporan_bibit` |
| `lahan` | `penanaman`, `bibit_pohon`, `laporan_panen`, `laporan_tanam`, `laporan_bibit` |
| `kategori_produk` | `jenis_produk` → `penanaman`, `bibit_pohon`, `produk_katalog` → `detail_pesanan` |
| `jenis_produk` | `penanaman`, `bibit_pohon`, `produk_katalog` → `detail_pesanan` |
| `produk_katalog` | `detail_pesanan` |
| `pesanan` | `detail_pesanan` |

> [!IMPORTANT]
> `kategori_produk.sub_bidang_id` memakai `nullOnDelete`, bukan cascade. Menghapus `sub_bidang` mengosongkan kolom pada kategori produk terkait, bukan menghapusnya — rantai cascade dari `bidang` terputus di tingkat 2. Hapus `kategori_produk` eksplisit bila ingin ikut terhapus.

> [!WARNING]
> Menghapus `ChapterPasar` ter-cascade melalui `kecamatan → lahan → penanaman` dan menghapus seluruh data pertanian terkait. FK `user.chapter_pasar_id` memakai `nullOnDelete` sehingga akun pengguna tetap ada.
