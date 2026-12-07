---
scope: api/overview
canonical-for: ["konvensi API", "autentikasi", "autoritasi & RBAC", "prop global Inertia", "pengaturan akun"]
sources: ["routes/web.php", "config/fortify.php", "app/Http/Middleware/HandleInertiaRequests.php"]
last-verified: 2026-11-19
---

# API & Konvensi Backend ETAPE BMS

> Untuk agen. Berkas ini menjelaskan **konvensi**, **autentikasi**, **otorisasi**, dan **prop global**. Daftar rute ada di berkas rute terkait. Skema basis data ada di `../DOMAIN_MODEL.md`.

## 1. Ikhtisar Arsitektur

```mermaid
graph TD
    subgraph Frontend["Frontend (React + Inertia.js)"]
        Pages["Inertia Pages"]
    end

    subgraph Backend["Backend (Laravel 13)"]
        Routes["Routes (web.php)"]
        Middleware["Middleware (auth, role, inertia)"]
        Controllers["Controllers"]
        FormRequests["Form Requests"]
        Models["Eloquent Models"]
        Services["Services"]
        Enums["PHP Enums"]
        DB["MySQL 8 Database"]
    end

    Pages -- "Inertia Visit / router.post" --> Routes
    Routes --> Middleware
    Middleware --> Controllers
    Controllers --> FormRequests
    Controllers --> Services
    Controllers --> Models
    Models --> Enums
    Models --> DB
    Controllers -- "Inertia::render / redirect" --> Pages
```

### Keputusan Arsitektur Kunci

| Aspek | Detail |
|--------|--------|
| **Framework** | Laravel 13.x |
| **Binding Frontend** | Inertia.js (render halaman, bukan REST API) |
| **Autentikasi** | Laravel Fortify (berbasis sesi, cookie) |
| **2FA & Passkey** | Fortify TwoFactor + Laravel Passkeys |
| **Basis Data** | MySQL 8 (`DB_CONNECTION=mysql`) |
| **Primary Key** | UUID v4 di semua tabel |
| **Routing** | Server-side via `Inertia::render()` |
| **Mutasi** | Inertia `router.post/put/delete` → `RedirectResponse` + flash |
| **Enum** | Backed PHP string enum (`StatusPengajuan`, `TipePengajuan`, `StatusLahan`, `StatusPenanaman`) |

> [!IMPORTANT]
> **Tidak ada REST/JSON API.** Seluruh pertukaran data berjalan melalui **prop halaman Inertia** dan **submit form Inertia**. Mutasi mengembalikan `redirect()->back()->with('success', '...')`. Pengecualian: `GET /dashboard/global-search` dan `GET /pesanan/{pesanan}` mengembalikan `JsonResponse` (lihat `routes-dashboard.md` dan `routes-crud.md`).

## 2. Autentikasi & Sesi

Ditangani penuh oleh **Laravel Fortify**; frontend merender view Fortify via Inertia.

### Fitur Fortify Aktif

| Fitur | Status | Catatan |
|---------|--------|-------|
| Registrasi | ❌ Nonaktif | Akun dibuat oleh admin saja |
| Login | ✅ Aktif | Via `email` + `password` |
| Reset Password | ✅ Aktif | Alur berbasis email |
| Verifikasi Email | ✅ Aktif | Wajib untuk akses dashboard |
| Two-Factor Auth (2FA) | ✅ Aktif | TOTP, wajib konfirmasi |
| Passkeys (WebAuthn) | ✅ Aktif | Wajib konfirmasi password |

### Konfigurasi Auth

| Pengaturan | Nilai |
|---------|-------|
| Guard | `web` (sesi) |
| Field username | `email` |
| Username huruf kecil | `true` |
| Redirect pasca-login | `/dashboard` |
| Batas login | 5 percobaan/menit per email+IP |

### Rute Fortify (terdaftar otomatis)

| Method | URL | Kegunaan |
|--------|-----|---------|
| `GET` | `/login` | Halaman login |
| `POST` | `/login` | Autentikasi pengguna |
| `POST` | `/logout` | Logout & hapus sesi |
| `GET` | `/forgot-password` | Halaman lupa password |
| `POST` | `/forgot-password` | Kirim tautan reset |
| `GET` | `/reset-password/{token}` | Halaman reset password |
| `POST` | `/reset-password` | Aksi reset password |
| `GET` | `/email/verify` | Notis verifikasi email |
| `GET` | `/email/verify/{id}/{hash}` | Verifikasi email |
| `POST` | `/email/verification-notification` | Kirim ulang verifikasi |
| `POST` | `/user/two-factor-authentication` | Aktifkan 2FA |
| `DELETE` | `/user/two-factor-authentication` | Nonaktifkan 2FA |
| `GET` | `/user/two-factor-qr-code` | QR code 2FA |
| `GET` | `/user/two-factor-recovery-codes` | Kode pemulihan |
| `POST` | `/user/two-factor-recovery-codes` | Regenerasi kode pemulihan |
| `POST` | `/two-factor-challenge` | Verifikasi kode 2FA |
| `GET` | `/user/confirm-password` | Halaman konfirmasi password |
| `POST` | `/user/confirm-password` | Aksi konfirmasi password |

## 3. Otorisasi & Sistem Peran

### Peran Pengguna

Empat peran hierarkis sebagai enum pada tabel `user`:

| Peran | Nilai Kode | Deskripsi |
|------|-----------|-------------|
| **Super Admin** | `super_admin` | Akses penuh. Mengelola seluruh akun admin. |
| **Admin Pusat** | `admin_pusat` | Admin pusat. Mengelola wilayah, produk, petani. |
| **Admin Chapter** | `admin_chapter` | Admin chapter. Mengelola petani di chapter-nya. |
| **Petani Mitra** | `petani` | Mengelola siklus tanam miliknya, mengajukan laporan. |

### Middleware Berbasis Peran

`RoleMiddleware` kustom memeriksa `$request->user()->role` terhadap peran yang diizinkan:

```php
Route::middleware(['role:super_admin,admin_pusat'])  // Hanya peran ini
```

Bila tidak berwenang → **HTTP 403** dengan pesan: `"Akses tidak diizinkan."`

### Matriks Izin

| Aksi | super_admin | admin_pusat | admin_chapter | petani |
|--------|:-----------:|:-----------:|:-------------:|:------:|
| Lihat ringkasan dashboard | ✅ | ✅ | ✅ | ✅ |
| Kelola chapter pasar | ✅ | ✅ | ❌ | ❌ |
| Kelola kecamatan | ✅ | ✅ | ❌ | ❌ |
| Kelola lahan | ✅ | ✅ | ❌ | ❌ |
| Kelola data produk | ✅ | ✅ | ❌ | ❌ |
| Lihat halaman lahan | ✅ | ✅ | ✅ | ❌ |
| Lihat halaman petani | ✅ | ✅ | ✅ | ❌ |
| Lihat halaman pelaporan | ✅ | ✅ | ✅ | ❌ |
| Registrasi petani | ✅ | ✅ | ✅ | ❌ |
| Setujui/tolak pengajuan | ✅ | ✅ | ✅ | ❌ |
| Kelola akun admin | ✅ | ❌ | ❌ | ❌ |
| Lihat manajemen admin | ✅ | ❌ | ❌ | ❌ |
| Buat penanaman (milik sendiri) | ✅ | ✅ | ✅ | ✅ |
| Buat pesanan (kelola transaksi) | ✅ | ✅ | ✅ | ❌ |
| Lihat pesanan | ✅ | ✅ | ✅ | ❌ |
| Ajukan pengajuan | ❌ | ❌ | ❌ | ✅ |
| Lihat siklus tanam | ✅ | ✅ | ✅ | ✅ |
| Lihat bibit pohon | ✅ | ✅ | ✅ | ✅ |
| Tambah / ubah bibit pohon | ✅ | ✅ | ✅ (chapter) | ❌ |
| Hapus bibit pohon | ✅ | ✅ | ❌ | ❌ |
| Ekspor bibit pohon | ✅ | ✅ | ✅ (chapter) | ❌ |

## 4. Prop Global Inertia

Prop ini tersedia di **setiap halaman Inertia** via middleware `HandleInertiaRequests`. Akses dari `usePage().props`.

### Selalu Tersedia

| Prop | Tipe | Deskripsi |
|------|------|-------------|
| `name` | `string` | Nama aplikasi dari config |
| `auth.user` | `User \| null` | Objek pengguna yang sedang login |
| `sidebarOpen` | `boolean` | Status sidebar dari cookie |

### Tersedia Saat Login (lazy-loaded)

| Prop | Tipe | Deskripsi |
|------|------|-------------|
| `notifications` | `Notification[]` | Hingga 10 notifikasi pengajuan `diajukan` |
| `master` | `MasterData \| null` | Dataset induk untuk drawer quick-add |

#### Bentuk `Notification`

```typescript
interface Notification {
  id: string;              // UUID Pengajuan
  pengajuan_id: string;    // Sama dengan id
  title: string;           // "Pengajuan Perubahan" | "Laporan Tanam" | "Laporan Panen"
  description: string;     // Deskripsi yang dibaca manusia
  time_ago: string;        // mis. "2 hours ago"
  is_unread: boolean;      // Selalu true (untuk item menunggu)
  type: 'perubahan_data' | 'laporan_tanam' | 'laporan_panen';
}
```

#### Bentuk `MasterData`

```typescript
interface MasterData {
  chapters: ChapterPasar[];            // dengan kecamatan[]; kosong untuk peran tanpa chapter
  kecamatans: Kecamatan[];
  lahans: Lahan[];                     // dengan user
  jenisProduks: JenisProduk[];         // dengan kategoriProduk
  kategoriProduks: KategoriProduk[];   // dengan subBidang
  petanis: User[];                     // role=petani only
  bibitPohons: BibitPohon[];           // hanya terisi untuk role petani

  // Hanya dikirim ke super_admin & admin_pusat; kuncinya tidak ada bagi peran lain
  bidangs?: Bidang[];                  // dengan subBidang
  subBidangs?: SubBidang[];

  // Hanya dikirim ke super_admin
  admins?: User[];                     // role=admin_pusat|admin_chapter
}
```

## 5. Pengaturan Akun

### Profil

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/settings/profile` | `profile.edit` | `auth` |
| `PATCH` | `/settings/profile` | `profile.update` | `auth` |
| `POST` | `/settings/profile/foto` | `profile.foto.upload` | `auth`, `verified` |
| `DELETE` | `/settings/profile/foto` | `profile.foto.hapus` | `auth`, `verified` |
| `DELETE` | `/settings/profile` | `profile.destroy` | `auth`, `verified` |

Body `profile.foto.upload`:

```typescript
{
  foto: File;   // required, image (jpg, jpeg, png, webp), max: 2048 KB
}
```

Body `profile.update`:

```typescript
{
  name: string;    // required, max:255 (dipetakan ke kolom 'nama' di DB)
  email: string;   // required, unique
}
```

Body `profile.destroy`:

```typescript
{
  password: string;   // required, harus cocok dengan password saat ini
}
```

> [!NOTE]
> Frontend mengirim `name` tetapi backend memetakannya ke kolom `nama`. Bila email berubah, `email_verified_at` direset ke `null`.

### Keamanan

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/settings/security` | `security.edit` | `auth`, `verified`, `RequirePassword` |
| `PUT` | `/settings/password` | `user-password.update` | `auth`, `verified`, `throttle:6,1` |

Prop halaman keamanan:

```typescript
{
  canManageTwoFactor: boolean;
  canManagePasskeys: boolean;
  passkeys: {
    id: string;
    name: string;
    authenticator: string;
    created_at_diff: string;
    last_used_at_diff: string | null;
  }[];
  passwordRules: string;
  twoFactorEnabled?: boolean;
  requiresConfirmation?: boolean;
}
```

Body `user-password.update`:

```typescript
{
  current_password: string;
  password: string;
  password_confirmation: string;
}
```

### Tampilan

| Method | URL | Nama Rute | Middleware |
|--------|-----|-----------|------------|
| `GET` | `/settings/appearance` | `appearance.edit` | `auth`, `verified` |

Halaman Inertia statis: `settings/appearance` (tanpa prop tambahan).

## 6. Format Error & Flash

Error validasi memakai format standar Laravel, dikirim sebagai prop error Inertia:

```typescript
// Tersedia via usePage().props.errors
{
  errors: {
    [fieldName: string]: string;   // Pesan error pertama per field
  }
}
```

Pesan sukses/error di-flash ke sesi:

```typescript
// Tersedia via usePage().props.flash
{
  flash: {
    success?: string;
    error?: string;
  }
}
```

HTTP 404 (Not Found) untuk rute web yang tidak terdaftar dirender sebagai halaman Inertia standalone `error-404` dengan status code 404 via `Route::fallback` (`routes/web.php`) dan exception handler (`bootstrap/app.php`). Permintaan berheader JSON/API tetap mengembalikan respons JSON 404. Detail: `routes-public.md`.

## Lihat Juga

- `routes-public.md` — beranda, katalog, statistik, sigaokmas
- `routes-dashboard.md` — halaman dashboard + prop
- `routes-crud.md` — CRUD + validasi
- `routes-pengajuan.md` — pengajuan + approve/reject
- `../DOMAIN_MODEL.md` — entitas & relasi
