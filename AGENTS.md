# AGENTS.md — Panduan AI Coding Agent ETAPE BMS

> Berkas root ini memuat **protokol wajib**, **aturan selalu-aktif**, dan **peta dokumen**. Detail per domain ada di `docs/`. Baca baris peta yang relevan, lalu buka **hanya** berkas yang ditunjuk — jangan memuat seluruh `docs/` sekaligus.

## 0. Protokol Wajib Agen (Pre-Flight, Atomic Edit, Konfirmasi)

### 0.1 Urutan Wajib

1. Baca `docs/INDEX.md` bagian 1 → tentukan berkas dokumen yang relevan dengan tugas ini.
2. Baca berkas yang ditunjuk baris itu **sebelum** Write/Edit/command pertama.
3. Baru bertindak.

Dilarang menebak isi `docs/`. Ingatan sesi sebelumnya bukan pengganti membaca — konteks sesi baru selalu kosong.

### 0.2 Gerbang Aksi (Fail-Safe Rule)

Yang dilarang adalah **menulis tanpa membaca**, bukan menjawab. Tiga keadaan:

- **Pertanyaan read-only** (menjelaskan, mencari, menghitung, meninjau) → jawab langsung. Tidak ada gerbang.
- **Aksi yang mengubah sistem** (Write, Edit, hapus, `git`, migrasi, perintah yang menulis) → WAJIB sudah membaca dokumen pemilik area tersebut pada siklus ini. Bila belum: **berhenti, baca, lalu lanjutkan.** Jangan menolak tugasnya; lengkapi syaratnya.
- **Dokumen tidak ada, atau dua dokumen saling bertentangan** → jangan menebak, jangan diam-diam memilih satu. Hentikan aksi dan laporkan: berkas mana yang berselisih dan pada fakta apa. Ini satu-satunya keadaan yang boleh berhenti dan bertanya.

### 0.3 Atomic Edit Protocol

Setiap prompt yang mengubah kode menutup siklusnya dengan dokumen yang sudah diselaraskan — dalam **satu** siklus, bukan PR lanjutan:

| Yang kamu ubah | Yang WAJIB ikut berubah di commit yang sama |
|---|---|
| rute, controller, FormRequest | `docs/api/routes-*.md` (+ `docs/api/README.md` bila menyentuh auth/RBAC) |
| model, migrasi, enum | `docs/DOMAIN_MODEL.md` |
| policy, peran, hierarki registrasi | `docs/ROLES_WORKFLOW.md` |
| `resources/js/constants/*`, teks antarmuka apa pun | `docs/KAMUS_KOSAKATA.md` |
| perintah, CI, gaya kode, tooling | `docs/RULES.md` |
| stack, versi, folder, gotcha | `docs/ARCHITECTURE.md` |
| tambah/hapus/rename berkas `docs/` | `docs/INDEX.md` **dan** `llms.txt` |
| tambah/hapus rute atau entitas | `docs-map.json` |

Lalu perbarui `last-verified` berkas yang tersentuh ke tanggal hari ini.

Peta mesin dari aturan ini adalah `docs-map.json`; `php scripts/docs-guard.php --drift` membacanya. Bila hook menolak aksimu, itu bukan saran dan bukan bug — selesaikan dokumennya, lalu ulangi aksi.

### 0.4 Protokol Pemangkasan (anti kontaminasi konteks)

- Dokumen usang **dipangkas dua fase**, tidak dihapus buta:
  1. Tandai frontmatter `status: deprecated` + `superseded-by: <path>`. Keluarkan barisnya dari peta tugas `docs/INDEX.md` bagian 1 dan dari `llms.txt`.
  2. Baru hapus setelah satu rilis tanpa rujukan. Bila ada tautan luar, sisakan stub penunjuk.
- Dilarang menyalin isi satu dokumen ke dokumen kedua. Bila satu fakta muncul di dua tempat, satu harus jadi penunjuk: `> Kanonik: <path>`.
- Dilarang membuat berkas dokumen baru bila berkas kanonik yang ada masih bisa menampungnya.
- Dilarang menautkan dokumen ber-`status: deprecated` dari `AGENTS.md`, `docs/INDEX.md`, atau `llms.txt`.

### 0.5 Konfirmasi Wajib

Setiap balasan yang menyentuh kode diakhiri blok ini, apa adanya:

```
[Docs Consulted: path/ke/doc.md]
[Docs Updated: path/ke/doc.md]
```

Bila lebih dari satu, ulangi barisnya. Bila tidak ada dokumen yang perlu diperbarui:

```
[Docs Updated: None needed — <alasan satu baris yang menyebut mengapa perubahan ini tidak menyentuh fakta terdokumentasi>]
```

"None needed" tanpa alasan dianggap belum selesai.

## 1. Peta Dokumen (Baca Sesuai Tugas)

| Tugas | Buka |
|---|---|
| Indeks lengkap & metadata | `docs/INDEX.md` |
| Kosakata antarmuka (label, tombol, URL, CSV) | `docs/KAMUS_KOSAKATA.md` |
| Desain UI dashboard, tema, animasi, PWA | `docs/DESIGN.md` |
| Desain UI halaman publik (beranda, katalog, 404) | `docs/DESIGN_PUBLIC.md` |
| Entitas, kolom, relasi, enum, ERD | `docs/DOMAIN_MODEL.md` |
| Tipe TypeScript frontend | `docs/api/types.md` |
| Peran, hierarki registrasi, alur kerja | `docs/ROLES_WORKFLOW.md` |
| Stack, arsitektur, folder, gotchas | `docs/ARCHITECTURE.md` |
| Perintah, gaya kode, CI, git/PR | `docs/RULES.md` |
| Rute & API backend | `docs/api/README.md` lalu `docs/api/routes-*.md` |
| Ringkasan proyek & domain | `docs/CONTEXT.md` |
| Setup mesin | `README.md` |

## 2. Aturan Selalu-Aktif

### Bahasa

- **Komunikasi & output agent:** Bahasa Indonesia untuk semua penjelasan, pesan, balasan, dan luaran interaksi.
- **Kode & dokumentasi:** dokumentasi kode, komentar, pesan kesalahan (`error messages`), dan teks antarmuka wajib Bahasa Indonesia.

### Kosakata Antarmuka (Wajib)

Sebelum menulis/mengubah **teks apa pun yang dibaca pengguna** — label, judul halaman, judul tabel, tombol, placeholder, tooltip, `aria-label`, pesan toast, pesan validasi, header kolom CSV, nama berkas halaman, controller, rute, nilai parameter URL — patuhi `docs/KAMUS_KOSAKATA.md`.

- **Satu konsep, satu nama**, menembus seluruh permukaan (navigasi == judul halaman == tombol form == toast == parameter URL == header CSV == pesan error).
- **Dilarang sinonim bergantian.** Istilah terlarang ada di kamus Bab 12.
- **Kamus menuntun teks antarmuka, bukan identifier kode.** Nama variabel, fungsi, kelas CSS, kolom basis data, dan model **tidak diubah** walau berbahasa Inggris. Contoh: `progress_tanam`, `getProgressColorTokens`, `pending_count`, `Penanaman` semuanya sah.
- **Dilarang teks HURUF KAPITAL MENYELURUH (ALL-CAPS)** di antarmuka, kecuali identifier teknis (`L-AJI-001`, `KEC-04`, `H-3`).
- Angka bisnis memakai `tabular-nums`; `font-mono` hanya untuk identifier mesin (UUID, token, kode petak).

### Kontrak Data (Staged Approval)

Alur pengajuan (laporan tanam, laporan panen, laporan bibit, perubahan data) bersifat **staged approval**: simpan sementara dengan status `diajukan` pada model `Pengajuan`, tulis final **hanya** setelah admin menyetujui (`disetujui`) atau batalkan (`ditolak`). Jangan tulis ke tabel final sebelum disetujui.

### Registrasi Berjenjang

Jangan izinkan role rendah meregistrasi role setara/lebih tinggi. Hierarki: SuperAdmin → AdminPusat → AdminChapter → Petani.

## 3. Stack & Arsitektur

Laravel 13 / PHP 8.3 / Eloquent / Inertia.js 3 / React 19 / TypeScript / Tailwind CSS v4 / **MySQL 8**. Backend Laravel monolitik MVC melayani SPA React via Inertia.js. **Tidak ada REST API** (kecuali `GET /dashboard/global-search`). Detail: `docs/ARCHITECTURE.md`.

## 4. Verifikasi Sebelum Menutup Tugas

**Wajib dijalankan sebelum menutup tugas:**

```
composer run ci:check
```

Perintah `composer run ci:check` adalah standar emas verifikasi tunggal terlengkap yang merefleksikan seluruh pipeline GitHub Actions CI (mencakup Vite build, ESLint, Prettier, TypeScript, Pint, PHPStan Level 8, docs check & drift, Pest/PHPUnit tests, Vitest, dan audit keamanan). Perintah individual tidak lagi diperlukan secara terpisah saat menutup tugas. Daftar rincian perintah: `docs/RULES.md` bagian 2.

## 5. Dilarang Disentuh

`vendor/`, `node_modules/`, `public/build/`, `bootstrap/cache/`, `storage/inertia-devtools/`.

## 6. Aturan Pemeliharaan Dokumen

- Satu fakta hidup di **satu** berkas kanonik (kolom *Kanonik* di `docs/INDEX.md`). Berkas lain hanya menaut.
- Tautan antar-dokumen **relatif**; dilarang absolut atau berawalan `file://`.
- Bila kode dan dokumen berselisih, **kode yang benar** — selaraskan dokumen pada komit yang sama. Pengecualian: `docs/KAMUS_KOSAKATA.md` memutus untuk kosakata antarmuka.
- Jalankan `composer run docs:check` setiap kali menyentuh berkas `docs/`.
