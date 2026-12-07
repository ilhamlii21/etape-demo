# ETAPE BMS

Manajemen Data Pertanian & Pasar — Aplikasi Etalase Pertanian Banyumas.

## Quickstart

```
composer install && npm install
cp .env.example .env
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
composer run dev
```

- `composer install` — dependensi PHP/Laravel.
- `npm install` — dependensi JS/React.
- `cp .env.example .env` — salin konfigurasi environment.
- `php artisan key:generate` — generate kunci enkripsi aplikasi.
- `php artisan storage:link` — buat tautan simbolik storage publik.
- `php artisan migrate --seed` — migrasi tabel + seeder (data awal/dummy).
- `composer run dev` — jalankan server lokal (Laravel + Vite).

## Konfigurasi MySQL (`.env`)

Buat database MySQL baru, lalu sesuaikan `.env`:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=etape_bms
DB_USERNAME=root
DB_PASSWORD=
```

## Dokumentasi

| Topik | Berkas |
|---|---|
| Peta dokumen lengkap | `docs/INDEX.md` |
| Ringkasan proyek & domain | `docs/CONTEXT.md` |
| Stack, arsitektur, gotchas | `docs/ARCHITECTURE.md` |
| Perintah, gaya kode, CI, git/PR | `docs/RULES.md` |
| Panduan AI coding agent | `AGENTS.md` |

Perintah verifikasi & build (`composer run ci:check`, `npm run build`, dll.) ada di `docs/RULES.md` §2.
