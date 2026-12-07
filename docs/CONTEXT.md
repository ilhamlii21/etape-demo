---
scope: project-context
canonical-for: ["gambaran umum proyek", "tujuan aplikasi", "ringkasan domain", "ubiquitous language"]
sources: ["SRS Etape v1.3 (draft, 31/08/2026)", "AGENTS.md"]
last-verified: 2026-10-09
---

# Konteks Proyek

> Ringkasan cepat untuk memahami **apa** aplikasi ini dan **mengapa**. Detail teknis ada di berkas lain (lihat `INDEX.md`).

## 1. Fungsi Aplikasi

**ETAPE BMS** (Aplikasi Etalase Pertanian Banyumas) adalah aplikasi manajemen data pertanian dan pasar. Cakupan:

- Melacak **penanaman**, **laporan panen**, **laporan tanam**, **lahan pertanian**, **chapter pasar**, **kategori produk**, **produk katalog**, dan **pengajuan perubahan data**.
- Etalase bersifat **memajang produk saja** — **tanpa transaksi jual-beli**.
- **Tidak mengekspos identitas petani** ke pengunjung.

Sumber kebutuhan resmi: **SRS Etape v1.3 (draft, 31/08/2026)**.

## 2. Ringkasan Domain

Struktur data inti (detail penuh: `DOMAIN_MODEL.md`):

- **Geografis:** Chapter Pasar → Kecamatan → Lahan → Siklus Tanam.
- **Taksonomi produk (4 tingkat):** Bidang → Sub Bidang → Kategori Produk → Jenis Produk → Produk Katalog.
- **Peran (4):** SuperAdmin, AdminPusat, AdminChapter, Petani Mitra (detail: `ROLES_WORKFLOW.md`).
- **Pengajuan (staged approval):** Laporan Tanam, Laporan Panen, Laporan Bibit, Perubahan Data.

## 3. Ubiquitous Language

Satu konsep, satu nama, menembus seluruh permukaan (navigasi, judul halaman, tombol, toast, parameter URL, header CSV, pesan error).

| Konsep | Istilah baku | Terlarang |
|---|---|---|
| Tingkat 4 klasifikasi produk | **Jenis Produk** | Komoditas, Item, SKU |
| Masa budidaya | **Siklus Tanam** | Batch Tanam, Periode Tanam |
| Pengguna petani | **Petani Mitra** | Petani Binaan, User Tani, Mitra |
| Titik distribusi pasar | **Chapter Pasar** | Cabang, Hub, Pos, Depo |
| Wilayah binaan | **Kecamatan** | Distrik, Area, Wilayah |
| Lahan garapan | **Lahan** | Plot, Petak Tanah, Kebun |
| Usulan menunggu keputusan | **Pengajuan** | Berkas, Request, Ticket |
| Halaman katalog publik | **Katalog** | Etalase, Showcase |

> **Sumber tunggal kebenaran kosakata antarmuka: `KAMUS_KOSAKATA.md`.** Bila tabel di atas dan kamus berselisih, kamus yang benar. Tabel ini berlaku hanya untuk **teks yang dibaca pengguna**, bukan identifier kode (nama variabel, fungsi, kolom DB, kelas).

Batas bahasa: **dokumentasi, komentar, pesan error, dan teks antarmuka wajib Bahasa Indonesia.** Lihat `RULES.md`.
