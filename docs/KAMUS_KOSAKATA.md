---
scope: kamus-kosakata
canonical-for: ["seluruh teks antarmuka", "nilai parameter URL", "header kolom CSV"]
sources: ["resources/js/constants/", "docs/INDEX.md"]
last-verified: 2026-11-26
max-lines: "785"
---

# Kamus Kosakata Baku ETAPE BMS

Dokumen ini adalah **sumber tunggal kebenaran (single source of truth)** untuk seluruh kosakata yang tampil di antarmuka ETAPE BMS. Setiap label, judul, tombol, placeholder, tooltip, pesan toast, pesan validasi, header kolom, dan parameter URL **wajib** mengikuti kamus ini.

Rujukan: `DESIGN.md` (Standar Kosakata Terpadu, Audit Fragmentasi Kosakata, Estetika & Densitas) · `AGENTS.md` (Bahasa) · `RULES.md` (Gaya Kode & Verifikasi).

---

## 1. Aturan Pakai (Wajib)

### 1.1 Satu Konsep, Satu Nama

Dilarang memakai sinonim bergantian untuk entitas, aksi, atau status yang sama. Konsistensi wajib menembus **tujuh permukaan** berikut sekaligus:

| # | Permukaan | Contoh |
|---|---|---|
| 1 | Navigasi Sidebar / Mobile Nav | `Data Chapter Pasar` |
| 2 | Judul Halaman (`<Head>`) dan `<h1>` | `Data Chapter Pasar - ETAPE BMS` |
| 3 | Judul Tabel / Judul Seksi | `Daftar Chapter Pasar` |
| 4 | Tombol & Label Form | `Tambah Chapter` |
| 5 | Pesan Toast / Notifikasi | `Chapter berhasil ditambahkan.` |
| 6 | Parameter URL & Deep-link | `?tab=Tersedia` |
| 7 | Header Kolom Ekspor CSV | `Chapter`, `Kecamatan`, `Penanggung Jawab` |

Bila satu istilah diubah, ubah di **ketujuh** tempat itu pada komit yang sama.

### 1.2 Bahasa Indonesia Baku & Ringkas

- Semua teks antarmuka berbahasa Indonesia sesuai kaidah KBBI.
- Hindari jargon pengembang dan istilah basis data (`master item entity`, `polymorphic`, `record`, `payload`, `trigger`).
- Hindari jargon industri yang kaku bila ada padanan sehari-hari.
- Utamakan kata terpendek yang tetap baku, karena antarmuka ETAPE padat data (`DESIGN.md` Bab 9). Contoh: pakai `Lahan`, bukan `Petak Tanah Garapan`.
- **Dilarang menulis teks antarmuka dengan HURUF KAPITAL MENYELURUH (ALL-CAPS)** — melelahkan mata (`DESIGN.md` Bab 1). Kapital menyeluruh hanya boleh pada kode teknis strukural yang memang kapital (`L-AJI-001`, `KEC-04`, `ADM-xxxxxx`, `PTN-xxxxxx`, `H-3`).

### 1.3 Berorientasi Aksi

- Tombol dimulai dengan kata kerja spesifik: `Tambah`, `Ubah`, `Hapus`, `Unduh`, `Simpan`, `Setujui`, `Tolak`, `Cari`, `Saring`, `Urutkan`, `Segarkan`.
- **Dilarang** tombol ambigu: `OK`, `Klik di Sini`, `Proses`, `Lanjut`, `Ya`, `Tidak`, `Submit`.
- Konfirmasi destruktif menyebut objeknya: `Hapus 3 Chapter`, bukan `Ya`.

### 1.4 Larangan "Yapping"

Microcopy data-heavy tidak boleh bertele-tele. Subtitle dekoratif tanpa nilai operasional harus dihapus, bukan diperhalus.

| Dilarang (yapping) | Ganti |
|---|---|
| `Terdaftar aktif` (sebagai subtitle angka Petani) | hapus, atau `Petani Mitra` |
| `Pasokan tercatat` (sebagai subtitle angka stok) | `Siap Panen` |
| `Titik Distribusi` (sebagai subtitle pengganti tanggal) | hapus |
| `Semua laporan di chapter ini telah terverifikasi. Tidak ada antrean pending.` | `Tidak ada pengajuan menunggu.` |
| `Komoditas mencapai fase panen optimal` | hapus |
| `Tampil di etalase publik` (subteks di bawah Produk Katalog) | hapus |
| `Estimasi panen tanaman` (subteks di bawah Durasi Panen) | hapus |

---

## 2. Entitas Domain

Kosakata ini mengikat model, relasi, label, dan rute.

| Istilah Baku | Definisi Ringkas | Wujud Teknis | Dilarang |
|---|---|---|---|
| **Bidang** | Tingkat 1 klasifikasi produk | tabel `bidang`, rute `/dashboard/bidang` | Sektor, Klasifikasi Utama |
| **Sub Bidang** | Tingkat 2 klasifikasi produk | tabel `sub_bidang`, rute `/dashboard/sub-bidang` | Subsektor, Anak Bidang |
| **Kategori Produk** | Tingkat 3 klasifikasi produk | tabel `kategori_produk`, rute `/dashboard/kategori-produk` | Kategori Komoditas, Kategori Barang |
| **Jenis Produk** | Tingkat 4 klasifikasi produk (daun) | tabel `jenis_produk`, rute `/dashboard/jenis-produk` | **Komoditas**, Master Produk, Item, Barang, SKU |
| **Jenis Tanaman** | Subtipe jenis produk ber-pola panen | turunan `jenis_produk`, `type = tanaman` | Tanaman Biasa, Hortikultura |
| **Jenis Bibit Pohon** | Subtipe jenis produk ber-metode perbanyakan | turunan `jenis_produk`, `type = bibit_pohon` | Bibit, Nursery |
| **Chapter Pasar** | Titik distribusi pasar tingkat chapter | tabel `chapter_pasar`, rute `/dashboard/chapter-pasar` | Cabang, Hub, Titik Distribusi, Pos, Depo |
| **Kecamatan** | Wilayah binaan di bawah chapter pasar | tabel `kecamatan`, rute `/dashboard/kecamatan` | Distrik, Area, Sub-region, Wilayah, Cakupan |
| **Lahan** | Petak lahan garapan milik petani | tabel `lahan`, rute `/dashboard/lahan` | Plot, Petak Tanah, Kebun, Tanah Garapan |
| **Petani Mitra** | Pengguna berperan petani | `user.role = petani` | Petani Binaan, Petani Terbina, Mitra, Anggota, Member, User Tani |
| **Kelompok Tani** | Afiliasi poktan petani mitra | kolom `kelompok_tani`, tampil `Poktan <nama>` | Gapoktan, Paguyuban |
| **Siklus Tanam** | Masa budidaya satu penanaman | tabel `penanaman`, rute `/dashboard/siklus-tanam` | Batch Tanam, Periode Tanam, Putaran Tanam |
| **Data Hasil Panen** | Rekap pelacakan hasil panen terverifikasi dan input manual admin | tabel `laporan_panen`, rute `/dashboard/hasil-panen` | Rekap Panen, Tracking Panen, Hasil Tani |
| **Bibit Pohon** | Item produksi bibit, progres berbasis sentimeter | tabel `bibit_pohon`, rute `/dashboard/bibit-pohon` | Nursery Stock, Seedling |
| **Pengajuan** | Berkas usulan petani yang menunggu keputusan admin | tabel `pengajuan`, rute `/dashboard/pelaporan` | Berkas, Request, Permintaan, Ticket |
| **Laporan Tanam** | Pengajuan berisi dokumentasi aktivitas tanam | `tipe = laporan_tanam` | Report Tanam, Dokumentasi Tanam (sebagai nama entitas) |
| **Laporan Panen** | Pengajuan berisi catatan hasil panen | `tipe = laporan_panen` | Report Panen |
| **Laporan Bibit** | Pengajuan berisi catatan kondisi bibit pohon | `tipe = laporan_bibit` | Report Bibit |
| **Perubahan Data** | Pengajuan berisi koreksi nilai data lama ke data baru | `tipe = perubahan_data` | Request Perubahan, Edit Request, Ubah Data (sebagai nama entitas) |
| **Produk Katalog** | Entitas stok etalase publik, terpisah dari pengajuan | tabel `produk_katalog`, rute `/dashboard/produk-katalog` | Etalase Produk, Listing |
| **Pesanan** | Transaksi pemesanan produk katalog oleh admin | tabel `pesanan`, rute `/dashboard/pesanan` | Order, Pembelian, Transaksi |
| **Detail Pesanan** | Baris item rincian produk dalam pesanan | tabel `detail_pesanan` | Item Pesanan, Order Item, Sub-pesanan |
| **Katalog** | Halaman etalase publik tanpa login | rute `/katalog` | Etalase (bila merujuk halaman publik), Showcase |
| **Penanggung Jawab** | Admin chapter yang ditugaskan | relasi `admin_penanggung_jawab` | PIC, PJ, Pengelola, Owner |
| **Admin** | Pengelola sistem berjenjang | `role` = super_admin / admin_pusat / admin_chapter | Pengelola, Operator, Supervisor, Webmaster |
| **SIGAOKMAS** | Sistem eksternal, hanya tautan keluar | rute `/sigaokmas` | SIGAOKMAS API, Sinkronisasi SIGAOKMAS |
| **Pengunjung** | Publik tanpa autentikasi di halaman katalog | — | Visitor, Guest, Tamu |

Catatan penting:

- **Jenis Produk** adalah istilah baku. Istilah **Komoditas** dilarang **tanpa pengecualian** — termasuk pada halaman publik (landing dan katalog). Satu konsep, satu nama, di seluruh permukaan.
- **Petani Mitra** hanya dipakai pada konteks antarmuka. Di dalam kode, `petani` (snake_case) tetap dipakai untuk kolom, relasi, dan enum — lihat Bab 11.
- **Kelompok Tani** ditulis lengkap pada label; singkatan `Poktan` hanya boleh pada nilai data yang sudah berbentuk singkatan dari basis data.
- **Siklus Tanam** adalah nama tampilan. Tabel basis data, model, dan enum tetap bernama `penanaman` / `Penanaman` / `StatusPenanaman` — lihat Bab 11.
- **Etalase Produk Unggulan** pada beranda menampilkan produk teratas berdasarkan stok terbesar dengan asal kecamatan (tanpa menampilkan harga).
- **Detail Produk Katalog** memakai label seksi `Produk Sama dari Daerah Lain` (dengan subjudul `<Jenis Produk> di Kecamatan dan Chapter Pasar lain`) sebelum seksi `Jenis Produk Lain`.

### Tabel Tunggal Entitas

Satu baris per entitas, mengikat **semua** lapisan. Bila salah satu kolom diubah, kolom lain pada baris itu harus ikut berubah di komit yang sama.

| Entitas | Rute Halaman | Nama Rute | Controller | Berkas Halaman | Model | Resource Mutasi |
|---|---|---|---|---|---|---|
| Bidang | `/dashboard/bidang` | `bidang.index` | `BidangController` | `pages/bidang/index.tsx` | `Bidang` | `bidang` |
| Sub Bidang | `/dashboard/sub-bidang` | `sub-bidang.index` | `SubBidangController` | `pages/sub-bidang/index.tsx` | `SubBidang` | `sub-bidang` |
| Kategori Produk | `/dashboard/kategori-produk` | `kategori-produk.index` | `KategoriProdukController` | `pages/kategori-produk/index.tsx` | `KategoriProduk` | `kategori-produk` |
| Jenis Produk | `/dashboard/jenis-produk` | `jenis-produk.index` | `JenisProdukController` | `pages/dashboard/JenisProdukPage.tsx` | `JenisProduk` | `jenis-produk` |
| Siklus Tanam | `/dashboard/siklus-tanam` | `dashboard.siklus-tanam` | `SiklusTanamController` | `pages/dashboard/SiklusTanamPage.tsx` | `Penanaman` | `siklus-tanam` |
| Data Hasil Panen | `/dashboard/hasil-panen` | `dashboard.hasil-panen` | `HasilPanenController` | `pages/dashboard/HasilPanenPage.tsx` | `LaporanPanen` | `hasil-panen` |
| Bibit Pohon | `/dashboard/bibit-pohon` | `dashboard.bibit-pohon` | `BibitPohonController` | `pages/dashboard/BibitPohonPage.tsx` | `BibitPohon` | `bibit-pohon` |
| Chapter Pasar | `/dashboard/chapter-pasar` | `dashboard.chapter-pasar` | `ChapterPasarController` | `pages/dashboard/ChapterPasarPage.tsx` | `ChapterPasar` | `chapter-pasar` |
| Kecamatan | `/dashboard/kecamatan` | `dashboard.kecamatan` | `KecamatanController` | `pages/dashboard/KecamatanPage.tsx` | `Kecamatan` | `kecamatan` |
| Lahan | `/dashboard/lahan` | `dashboard.lahan` | `LahanController` | `pages/dashboard/LahanPage.tsx` | `Lahan` | `lahan` |
| Petani Mitra | `/dashboard/petani` | `dashboard.petani` | `PetaniController` | `pages/dashboard/PetaniPage.tsx` | `User` | `petani` |
| Admin | `/dashboard/admin` | `dashboard.admin` | `AdminController` | `pages/dashboard/ManajemenAdminPage.tsx` | `User` | `admin` |
| Pusat Pelaporan | `/dashboard/pelaporan` | `dashboard.pelaporan` | `DashboardController@pusatPelaporan` | `pages/dashboard/PusatPelaporanPage.tsx` | `Pengajuan` | `pengajuan` |
| Produk Katalog | `/dashboard/produk-katalog` | `dashboard.produk-katalog` | `DashboardController@produkKatalog` | `pages/dashboard/ProdukKatalogPage.tsx` | `ProdukKatalog` | `katalog` |
| Pesanan | `/dashboard/pesanan` | `dashboard.pesanan` | `DashboardController@pesanan` | `pages/dashboard/PesananPage.tsx` | `Pesanan` | `pesanan` |
| Katalog (publik) | `/katalog` | `katalog.index` | `KatalogProdukController` | `pages/katalog/index.tsx` | `ProdukKatalog` | — |
| Statistik (publik) | `/statistik` | `statistik.index` | `StatistikController` | `pages/statistik/index.tsx` | — | — |

**Aturan tabel ini:**

- Taksonomi empat tingkat (Bidang → Sub Bidang → Kategori Produk → Jenis Produk) **wajib** bersarang di bawah `/dashboard/`, sejajar, memakai `{entitas}/index.tsx` sebagai pola berkas, dan `{Entitas}Controller@index` sebagai pengelola halaman.
- Setiap entitas punya **tepat satu** pintu halaman. Dua rute yang merender komponen yang sama dilarang.
- Nama berkas halaman memakai `PascalCase` + akhiran `Page` untuk halaman bergaya dashboard-length, dan `{entitas}/index.tsx` untuk halaman taksonomi. Ikuti baris yang sudah ada; jangan memperkenalkan pola ketiga.

---

## 3. Navigasi & Halaman

| Rute | Label Sidebar / Nav | Judul Halaman (`<Head>`) | Judul `<h1>` |
|---|---|---|---|
| `/` | — (landing publik) | `ETAPE BMS` | — |
| `/katalog` | `Katalog` | `Katalog Produk Pertanian Banyumas` | `Katalog` |
| `/statistik` | `Statistik` | `Statistik Pertanian Banyumas` | `Statistik` |
| `/dashboard` | `Ringkasan` | `Ringkasan <Peran> - ETAPE BMS` | `Ringkasan` |
| `/dashboard/siklus-tanam` | `Data Siklus Tanam` | `Data Siklus Tanam - ETAPE BMS` | `Data Siklus Tanam` |
| `/dashboard/hasil-panen` | `Data Hasil Panen` | `Data Hasil Panen - ETAPE BMS` | `Data Hasil Panen` |
| `/dashboard/bibit-pohon` | `Data Bibit Pohon` | `Data Bibit Pohon - ETAPE BMS` | `Data Bibit Pohon` |
| `/dashboard/chapter-pasar` | `Data Chapter Pasar` | `Data Chapter Pasar - ETAPE BMS` | `Data Chapter Pasar` |
| `/dashboard/kecamatan` | `Data Kecamatan` | `Data Kecamatan - ETAPE BMS` | `Data Kecamatan` |
| `/dashboard/bidang` | `Data Bidang` | `Data Bidang - ETAPE BMS` | `Data Bidang` |
| `/dashboard/sub-bidang` | `Data Sub Bidang` | `Data Sub Bidang - ETAPE BMS` | `Data Sub Bidang` |
| `/dashboard/kategori-produk` | `Data Kategori Produk` | `Data Kategori Produk - ETAPE BMS` | `Data Kategori Produk` |
| `/dashboard/jenis-produk` | `Data Jenis Produk` | `Data Jenis Produk - ETAPE BMS` | `Data Jenis Produk` |
| `/dashboard/lahan` | `Data Lahan` | `Data Lahan - ETAPE BMS` | `Data Lahan` |
| `/dashboard/petani` | `Data Petani Mitra` | `Data Petani Mitra - ETAPE BMS` | `Data Petani Mitra` |
| `/dashboard/pelaporan` | `Pusat Pelaporan` | `Pusat Pelaporan - ETAPE BMS` | `Pusat Pelaporan` |
| `/dashboard/produk-katalog` | `Produk Katalog` | `Produk Katalog - ETAPE BMS` | `Produk Katalog` |
| `/dashboard/pesanan` | `Data Pesanan` | `Data Pesanan - ETAPE BMS` | `Data Pesanan` |
| `/dashboard/admin` | `Manajemen Admin` | `Manajemen Admin - ETAPE BMS` | `Manajemen Admin` |
| `/settings` | `Pengaturan` | `Pengaturan Akun - ETAPE BMS` | `Pengaturan` |
| `/settings/profile` | `Profil` | `Profil - ETAPE BMS` | `Profil` |
| `/settings/appearance` | `Tema` | `Tema - ETAPE BMS` | `Tema` |
| `/settings/security` | `Keamanan` | `Keamanan Akun - ETAPE BMS` | `Keamanan` |
| `/login` | — | `Masuk - ETAPE BMS` | `Masuk` |

**Pemetaan halaman → URL → komponen:**

| Halaman | Berkas komponen |
|---|---|
| Ringkasan Super Admin | `pages/dashboard/SuperAdminDashboard.tsx` |
| Ringkasan Admin Pusat | `pages/dashboard/AdminPusatDashboard.tsx` |
| Ringkasan Admin Chapter | `pages/dashboard/AdminChapterDashboard.tsx` |
| Ringkasan Petani Mitra | `pages/dashboard/PetaniDashboard.tsx` |
| Data Siklus Tanam | `pages/dashboard/SiklusTanamPage.tsx` |
| Data Hasil Panen | `pages/dashboard/HasilPanenPage.tsx` |
| Data Bibit Pohon | `pages/dashboard/BibitPohonPage.tsx` |
| Data Chapter Pasar | `pages/dashboard/ChapterPasarPage.tsx` |
| Data Kecamatan | `pages/dashboard/KecamatanPage.tsx` |
| Data Lahan | `pages/dashboard/LahanPage.tsx` |
| Data Jenis Produk | `pages/dashboard/JenisProdukPage.tsx` |
| Data Petani Mitra | `pages/dashboard/PetaniPage.tsx` |
| Pusat Pelaporan | `pages/dashboard/PusatPelaporanPage.tsx` |
| Produk Katalog | `pages/dashboard/ProdukKatalogPage.tsx` |
| Data Pesanan | `pages/dashboard/PesananPage.tsx` |
| Manajemen Admin | `pages/dashboard/ManajemenAdminPage.tsx` |
| Data Bidang | `pages/bidang/index.tsx` |
| Data Sub Bidang | `pages/sub-bidang/index.tsx` |
| Data Kategori Produk | `pages/kategori-produk/index.tsx` |
| Halaman Tidak Ditemukan (404) | `pages/error-404.tsx` |

**Aturan istilah navigasi:**

- `Ringkasan` menggantikan `Overview` dan `Dashboard` sebagai label antarmuka. `Dashboard` dilarang sebagai label; segmen URL `/dashboard` tetap tidak diubah.
- `Beranda` **hanya** untuk landing publik `/`. Dilarang dipakai untuk `/dashboard`.
- Halaman `/dashboard/jenis-produk` berlabel `Data Jenis Produk`, bukan `Data Komoditas`.
- Halaman `/dashboard/siklus-tanam` khusus untuk penanaman/tanaman. Data bibit pohon dipisahkan ke halaman mandiri di `/dashboard/bibit-pohon` (`Data Bibit Pohon`). Akses mundur parameter `seksi=bibit` pada `/dashboard/siklus-tanam` dialihkan otomatis ke `/dashboard/bibit-pohon`.
- **Hierarki Breadcrumbs Admin:** Rantai rekam jejak navigasi memakai `Ringkasan` sebagai akar (`/dashboard`). Breadcrumbs merekam histori klik navigasi antar-modul yang terus bertambah maju saat berpindah halaman (contoh: `Ringkasan` > `Data Lahan` > `Data Petani Mitra`). Bila halaman dibuka via tautan entitas atau terisolasi oleh penyaring ID, breadcrumb menyertakan nama entitas terkait, contoh `Data Petani Mitra (Pak Sukardi)`. Bila filter dilepas, breadcrumb bertambah langkah baru ke keadaan tanpa filter (`Data Petani Mitra`) agar pengguna dapat mengklik kembali ke keadaan terfilter. Bila pengguna mengklik item ke belakang atau kembali ke `Ringkasan`, item di depannya dipertahankan redup (greyed out) sebagai riwayat maju hingga tertimpa saat pengguna membuka halaman baru. Breadcrumbs juga tampil pada halaman akar `/dashboard` sebagai penanda konteks halaman aktif (`Ringkasan`).

**Label seksi dan kartu metrik statistik publik (`/statistik`):** seksi ringkasan ber-`aria-label` `Ringkasan Metrik Publik`; dua kartu metriknya adalah `Luas Lahan Aktif` (nilai `m²`, keterangan `<n> Petak`) dan `Total Petani Mitra` (satuan `Petani`, keterangan `Tersebar di <n> Kecamatan`); seksi visualisasi berjudul `10 Jenis Produk Teratas`.

Kartu metrik `Total Panen` **dihapus** dari `/statistik`; data panen diwakili seksi `10 Jenis Produk Teratas`. Label `Total Panen Sah` tetap sah sebagai tooltip pada `/dashboard/hasil-panen`, tetapi dilarang sebagai kartu metrik statistik publik.

---

## 4. Peran Pengguna

Sumber: `resources/js/constants/roles.ts`.

| Nilai DB (`role`) | Label Antarmuka | Kode Konstanta | Dilarang |
|---|---|---|---|
| `super_admin` | `Super Admin` | `USER_ROLES.SUPER_ADMIN` | Superadmin, SuperAdmin, SA |
| `admin_pusat` | `Admin Pusat` | `USER_ROLES.ADMIN_PUSAT` | Pusat, Central Admin |
| `admin_chapter` | `Admin Chapter` | `USER_ROLES.ADMIN_CHAPTER` | Admin Cabang, Chapter Admin |
| `petani` | `Petani Mitra` | `USER_ROLES.PETANI` | Petani, Petani Binaan, User Tani |

Catatan: `Super Admin` dan `Admin Pusat` **selalu dua kata** (spasi), sesuai `formatRole()`. Bentuk `SuperAdmin` hanya boleh muncul sebagai nama kelas PHP.

---

## 5. Status & Enum

Seluruh label status wajib diambil dari `resources/js/constants/statuses.ts`. Jangan menulis literal status di komponen.

### 5.1 Status Pengajuan

Sumber: `STATUS_PENGAJUAN`.

| Nilai DB | Label Antarmuka | Warna Semantik | Dilarang |
|---|---|---|---|
| `diajukan` | `Diajukan` | warning (kuning) | Pending, Menunggu, Antre, Queued |
| `disetujui` | `Disetujui` | success (hijau) | Approve, ACC, Valid, Diterima, OK |
| `ditolak` | `Ditolak` | danger (merah) | Reject, Decline, Dibatalkan, Invalid |

### 5.2 Status Produksi

Sumber: `STATUS_PENANAMAN` (dipakai penanaman dan bibit pohon).

| Nilai DB | Label Antarmuka | Dilarang |
|---|---|---|
| `diajukan` | `Diajukan` | Pending, Draft |
| `disetujui` | `Disetujui` | Approve, Aktif (untuk konteks verifikasi) |
| `ditolak` | `Ditolak` | Reject |

### 5.3 Status Stok

Sumber: `STATUS_STOK`.

| Nilai DB | Label Antarmuka | Dilarang |
|---|---|---|
| `Tersedia` | `Tersedia` | Ready Stock, Ada, Ready, Siap Petik |
| `Menunggu Panen` | `Menunggu Panen` | On Progress, Belum Panen, Fase Rawat, In-Progress |
| `Habis` | `Habis` | Kosong, Nol, Out of Stock |

**Distingsi penting `Tersedia` vs `Siap Panen`:**

- `Tersedia` adalah **nilai status** (badge, filter tab, kolom Status). Pakai ini.
- `Siap Panen` adalah **frasa deskriptif** yang menjelaskan konteks angka. Contoh sah: subtitle kolom `Stok` pada tabel Chapter Pasar berbunyi `Siap Panen`, karena angka di atasnya adalah taksiran ton.

### 5.4 Status Lahan

Sumber: `STATUS_LAHAN`.

| Nilai DB | Label Antarmuka | Dilarang |
|---|---|---|
| `aktif` | `Aktif` | Berjalan, On, Enabled |
| `inaktif` | `Inaktif` | Tidak Aktif, Off, Mati, Nonaktif |
| `belum_verifikasi` | `Belum Verifikasi` | Unverified, Pending Verifikasi |

### 5.5 Status Operasional Chapter

Dipakai pada badge chapter dan kolom Status tabel Chapter Pasar.

| Kondisi | Label Antarmuka |
|---|---|
| `pending_count` = 0 | `Normal` |
| `pending_count` > 0 | `<N> Perlu Verifikasi`, contoh `3 Perlu Verifikasi` |

Istilah baku untuk kondisi menunggu keputusan admin adalah **Perlu Verifikasi**. Dilarang: `Menunggu Verifikasi`, `Pending`, `Antrean`, `Unverified`.

### 5.6 Label Turunan (sudah tersedia di `statuses.ts`)

Gunakan langsung, jangan tulis ulang literal di komponen.

| Pemetaan | Bentuk Baku |
|---|---|
| `LABEL_TIPE_JENIS_PRODUK` | `Tanaman`, `Bibit Pohon` |
| `LABEL_POLA_PANEN` | `Sekali Panen`, `Panen Berulang` |
| `LABEL_METODE_PERBANYAKAN` | `Bibit`, `Stek`, `Cangkok`, `Okulasi` |
| `labelStatusBibit()` | `Diajukan`, `Disetujui`, `Ditolak` |

Catatan `pola_panen`: nilai DB memakai bentuk underscore (`sekali_panen`), label antarmuka memakai spasi dan kapital di awal kata (`Sekali Panen`).

Catatan bibit pohon: `status` pada bibit pohon adalah **status verifikasi** warisan `STATUS_PENANAMAN` (Bab 5.2), bukan status stok. Karena itu `labelStatusBibit()` memakai `Diajukan`/`Disetujui`/`Ditolak` dan **dilarang** memakai `Tersedia`/`Menunggu Panen`. Frasa `Tersedia` pada seksi Bibit hanya sah sebagai **label badge kesiapan tanam pada kartu metrik**, bukan sebagai nilai status baris.

### 5.7 Tipe Pengajuan

Sumber: `TIPE_PENGAJUAN`.

| Nilai DB | Label Antarmuka |
|---|---|
| `laporan_tanam` | `Laporan Tanam` |
| `laporan_panen` | `Laporan Panen` |
| `laporan_bibit` | `Laporan Bibit` |
| `perubahan_data` | `Perubahan Data` |

### 5.8 Sumber Pencatatan

Sumber: `SUMBER_PENCATATAN` / `SumberPencatatan`.

| Nilai DB | Label Antarmuka |
|---|---|
| `petani` | `Laporan Petani` |
| `admin` | `Input Manual Admin` |

---

## 6. Aksi (Verba Tombol & Operasi)

| Istilah Baku | Penggunaan | Dilarang |
|---|---|---|
| **Tambah** | Membuat catatan baru. Tombol utama halaman daftar (contoh: `Tambah Chapter`, `Tambah Pesanan`). | Tambahkan (sebagai label tombol), Create, Buat Baru, Buat Pesanan, Input Baru |
| **Ubah** | Menyunting catatan yang ada. | **Edit** (label UI), Modify, Update, Ganti, Modifikasi |
| **Hapus** | Menghapus catatan. Tombol destruktif. | Delete, Remove, Buang |
| **Simpan** | Menyimpan perubahan form. | Submit, Save, Kirim (khusus form) |
| **Batal** | Menutup form tanpa menyimpan; juga membuang foto yang baru dipilih sebelum disimpan. | Cancel, Batalkan (label tombol), Tutup (bila maksudnya batal) |
| **Setujui** | Menerima pengajuan. | Approve, ACC, Validasi, Terima, OK |
| **Tolak** | Menolak pengajuan. | Reject, Decline, Tolak Permanen, Tidak |
| **Verifikasi** | Kata benda proses pemeriksaan pengajuan. | Approval, Validasi, Otorisasi, Konfirmasi |
| **Ekspor CSV** | Mengunduh data sebagai berkas CSV. | **Unduh CSV** (dipilih tidak dipakai), Export, Download Data, Ekspor Excel |
| **Impor** | Memasukkan data dari berkas. | Upload Data, Import |
| **Cari** | Menemukan baris data. Placeholder: `Cari <entitas>...` | Search, Find, Filter Pencarian |
| **Saring** | Membatasi baris berdasarkan kriteria. | Filter |
| **Urutkan** | Menyusun ulang baris. | Sort, Sorting |
| **Segarkan** | Memuat ulang data dari server. | Refresh, Reload, Muat Ulang |
| **Masuk** | Autentikasi. | Log in, Login, Sign in |
| **Keluar** | Mengakhiri sesi. | Log out, Logout, Sign out |
| **Pilih Foto** | Membuka pemilih berkas untuk mengunggah foto. | Upload Foto, Browse, Cari Berkas |
| **Simpan Foto** | Mengunggah foto yang sudah dipilih & dipratinjau. Muncul hanya bila ada foto yang belum disimpan, disertai teks `Foto belum disimpan.` | Unggah, Upload, Kirim Foto |
| **Hapus Foto** | Menghapus foto yang tersimpan. Konfirmasi berjudul `Hapus Foto {Entitas}` — contoh: `Hapus Foto Profil`, `Hapus Foto Chapter Pasar`, `Hapus Foto Kecamatan`, `Hapus Foto Jenis Produk`, `Hapus Foto Produk Katalog` (pola Bab 10.3). | Remove Photo, Buang Foto |
| **Foto {Entitas}** | Label field unggah gambar pada entitas yang mendukung foto. Pola: `Foto Profil`, `Foto Chapter Pasar`, `Foto Kecamatan`, `Foto Jenis Produk`, `Foto Produk Katalog`. Muncul sebagai label `<ImageUpload>` di drawer mode tambah dan mode ubah. Pada mode tambah, bila foto dipilih muncul keterangan bantu `Foto akan diunggah saat data disimpan.` | Gambar, Thumbnail, Cover, Image, Photo |
| **Lihat Rincian** | Membuka drawer detail. | Detail, View, Lihat Detail, Lihat Selengkapnya |
| **Tutup** | Menutup panel non-destruktif. | Close, Batal (bila maksudnya sekadar menutup) |

**Aturan tombol destruktif:** label menyebut jumlah objek bila massal. Contoh baku: `Hapus`, `Hapus 3 Chapter`, `Hapus 12 Lahan`. Modal konfirmasi memakai tombol `Hapus` (merah), bukan `Ya`.

---

## 7. Istilah Teknis Antarmuka

Istilah teknis ini dipakai di kode, komentar, dan dokumentasi. Boleh muncul di antarmuka hanya bila memang merujuk konsep tersebut.

| Istilah | Arti | Catatan Bahasa |
|---|---|---|
| **Drawer** | Panel samping geser dari kanan/bawah | Boleh di komentar kode. Di UI pakai aksi spesifik (`Lihat Rincian`, `Edit`) |
| **Modal** | Dialog melayang di tengah | Boleh di komentar kode |
| **Toast** | Notifikasi singkat mengapung | Boleh di komentar kode |
| **Tab** | Pemilih tampilan datar di dalam satu halaman | Di UI: gunakan sebagai suffix label, contoh `Semua`, `Tersedia`, `Menunggu Panen` |
| **Grid** | Tampilan kartu berjajar | Di UI: `Kartu` atau `Grid` (keduanya sah, pilih satu per halaman) |
| **Tabel** | Tampilan baris-kolom | Baku |
| **Bilah Aksi Massal** | Bar mengapung saat banyak baris dipilih | Baku |
| **Penyaring / Filter** | Kontrol pembatas data | Baku: `Penyaring` bila label UI panjang, `Saring` bila verba |
| **Deep-link** | Tautan langsung ke state tertentu via URL | Kode/dokumentasi saja |
| **Chip Penyaring** | Pil ringkas di baris alat yang menyebut satu penyaring aktif | Label memakai `Saring: <Penyaring>: <nilai>` atau `Lingkup: <Penyaring>: <nilai>`, lihat Bab 16 |
| **Badge** | Pil status berwarna | Kode/dokumentasi saja |
| **Empty State** | Tampilan saat data kosong | Dokumentasi saja; teks UI-nya mengikuti Bab 9 |

**Dilarang sebagai label antarmuka:** `Master Data`, `Record`, `Entity`, `Item`, `Payload`, `Endpoint`, `Query`, `Cache`, `Sync`.

---

## 8. Kolom Tabel & Header CSV

Header kolom tabel **wajib identik** dengan header kolom pada berkas CSV yang diekspor, dan sesuai urutan tampil.

### Prinsip Penulisan Header

- Judul kolom **satu baris**. Bila terlalu panjang, pilih sinonim baku yang lebih pendek — bukan dibiarkan membungkus.
- Jangan mengulang nama entitas halaman di setiap kolom. Contoh: kolom pertama tabel Chapter Pasar cukup `Chapter`, bukan `Nama Chapter Pasar`.
- Sertakan satuan dalam tanda kurung bila angka selalu bersatuan sama: `Luas Lahan (m²)`, `Populasi (Batang)`, `Progres (%)`.
- Kolom aksi selalu berlabel `Aksi` dan rata kanan.
- Lebar kolom aksi memakai satuan piksel tetap (`100px`), bukan persen, agar tombol tidak terjepit.
- Lebar kolom data memakai urutan baku `28%` (identitas), `22%` (entitas induk), `20%` (agregat pertama), `12%` (angka pendek), dan `18%` (agregat kedua) pada semua tabel data; total kolom persen wajib `100%`.

---

## 9. Satuan & Format Data

Sumber: `DESIGN.md` Bab 8.C, `AGENTS.md` (Rupa Huruf).

### 9.1 Satuan Baku

| Besaran | Satuan Baku | Contoh | Catatan |
|---|---|---|---|
| Berat | `Ton` bila ≥ 1 ton, `Kg` bila di bawahnya | `12,5 Ton`, `800 Kg` | Selalu ada spasi sebelum satuan |
| Luas | `m²` | `12.000 m²` | Basis data menyimpan m². `Ha` tidak dipakai di ETAPE |
| Jumlah tanaman | `Batang` | `1.200 Batang` | Khusus penanaman |
| Jumlah individu | `Petani`, `Orang` | `6 Petani` | Konteks kartu metrik boleh `Orang` |
| Jumlah bidang tanah | `Petak` | `15 Petak` | Khusus lahan |
| Jumlah wilayah | `Kecamatan` | `3 Kecamatan` | |
| Jumlah produk | `Jenis Produk` | `12 Jenis Produk` | Dilarang `Komoditas` |
| Jumlah berkas usulan | `Pengajuan` | `4 Pengajuan` | Dilarang `Berkas`, `Berkas Pending` |
| Tinggi bibit | `cm` | `45 cm` | Progres bibit pohon berbasis sentimeter |
| Umur tanaman | `HST` (hari setelah tanam) | `32 HST` | |
| Durasi menuju panen | `H-<N>` | `H-3`, `H-14` | `Hari Ini` bila N ≤ 0 |
| Persentase | `%` | `68%` | Tanpa spasi |

### 9.2 Penulisan Angka

- Desimal memakai **koma**: `12,5 Ton`.
- Ribuan memakai **titik**: `12.000 m²`.
- Selalu gunakan `toLocaleString('id-ID')` untuk angka bisnis.
- Selalu sematkan `tabular-nums` pada angka bisnis (metrik KPI, stok, luas, progres, persentase, pagination, tanggal) sesuai `AGENTS.md`.
- Dilarang memakai `font-mono` untuk angka bisnis. `font-mono` **hanya** untuk identifier mesin: UUID, kode petak `L-AJI-001`, kode kecamatan `KEC-04`, kode admin `ADM-xxxxxx`, kode petani `PTN-xxxxxx`, token, hash.

### 9.3 Penulisan Tanggal & Waktu

| Konteks | Format | Contoh |
|---|---|---|
| Tanggal penuh dalam tabel | `<D> <Mmm> <YYYY>` | `18 Sep 2026` |
| Rentang tanggal | `<D>–<D> <Mmm> <YYYY>` | `1–7 Sep 2026` |
| Waktu relatif baru | `<N> mnt lalu`, `<N> jam lalu` | `5 mnt lalu` |
| Waktu lampau jauh | tanggal penuh | `10 Ags 2026` |
| Sejak terdaftar | `Sejak <tanggal>` | `Sejak 10 Ags 2026` |
| Hitung mundur | `H-<N>` | `H-3` |

Singkatan bulan baku (tiga huruf, tanpa titik): `Jan`, `Feb`, `Mar`, `Apr`, `Mei`, `Jun`, `Jul`, `Ags`, `Sep`, `Okt`, `Nov`, `Des`.

### 9.4 Format Lain

- Nama chapter ditulis `Chapter <Nama>` bila nilainya belum berawalan `Chapter`.
- Nama kecamatan dibersihkan dari awalan teknis lewat `cleanKecamatan()` sebelum ditampilkan.
- Prefiks hasil pembersihan (`Kec.`, `Chapter`) adalah bagian dari **nilai**, bukan label. Bila nilai itu menjadi tautan entitas, seluruhnya termasuk prefiks dibungkus tautan; label kolom tetap di luar tautan.
- Email ditampilkan sebagai teks kecil, bukan tautan, kecuali memang dapat diklik.
- Persentase progres selalu 0–100, satu angka desimal maksimum.

---

## 10. Pola Microcopy

### 10.1 Placeholder Pencarian

Format baku: `Cari <entitas>...`

| Konteks | Placeholder Baku |
|---|---|
| Chapter Pasar | `Cari chapter...` |
| Kecamatan | `Cari kecamatan...` |
| Lahan | `Cari lahan...` |
| Petani Mitra | `Cari petani...` |
| Kategori Produk | `Cari kategori produk...` |
| Jenis Produk | `Cari jenis produk...` |
| Siklus Tanam | `Cari siklus tanam...` |
| Bibit Pohon | `Cari bibit pohon atau lahan...` |
| Produk Katalog | `Cari produk katalog...` |
| Pesanan | `Cari pesanan atau pembuat...` |
| Gabungan siklus & lahan | `Cari jenis produk atau lahan...` |

### 10.2 Keadaan Kosong

| Konteks | Teks Baku |
|---|---|
| Tidak ada hasil pencarian | `Tidak ada data sesuai pencarian.` |
| Belum ada data sama sekali | `Belum ada <entitas> terdaftar.` contoh `Belum ada lahan terdaftar.` |
| Belum ada penugasan admin | `Belum ditugaskan` |
| Tidak ada pengajuan menunggu | `Tidak ada pengajuan menunggu.` |
| Tidak ada notifikasi | `Belum ada notifikasi.` |
| Tanpa induk relasi | `Tanpa Induk` |
| Tidak ada jadwal panen | `Tidak ada jadwal panen dalam 14 hari ke depan.` |
| Tidak ada penanaman aktif pada produk katalog | `Tidak ada penanaman aktif untuk produk ini.` |
| Statistik jenis produk kosong | `Belum ada hasil panen disetujui pada bulan ini.` |

Aturan: dilarang mencampur `Tidak ada` dan `Belum ada` untuk kondisi yang sama. Pakai `Belum ada` bila datanya memang belum pernah diisi; pakai `Tidak ada` bila hasil penyaringan kosong.

### 10.3 Konfirmasi Destruktif

Struktur baku:

- Judul: `Hapus <Entitas>` contoh `Hapus Chapter Pasar`
- Isi: `Apakah Anda yakin ingin menghapus <entitas> ini? <Dampak singkat.>`
- Tombol batal: `Batal`
- Tombol konfirmasi: `Hapus`

Konfirmasi hapus foto (semua entitas): Judul `Hapus Foto <Entitas>`, isi baku: `Apakah Anda yakin ingin menghapus foto ini? Foto akan dihapus permanen.`

Dilarang: `Ya`, `Tidak`, `OK`, `Konfirmasi`, `Lanjutkan`.

### 10.4 Notifikasi (Toast)

Struktur baku: `<Entitas> berhasil <verba>.` / `<Entitas> gagal <verba>.`

| Kejadian | Teks Baku |
|---|---|
| Tambah sukses | `Chapter berhasil ditambahkan.` |
| Ubah sukses | `Data lahan berhasil diperbarui.` |
| Hapus sukses | `Petani mitra berhasil dihapus.` |
| Setujui sukses | `Pengajuan berhasil disetujui.` |
| Tolak sukses | `Pengajuan berhasil ditolak.` |
| Buat pesanan sukses | `Pesanan berhasil dibuat.` |
| Gagal umum | `Gagal menyimpan data. Coba lagi.` |
| Antre offline | `<Label> menunggu koneksi` |
| Sasaran tautan tidak ada | `Data yang dituju tidak ditemukan atau di luar lingkup akses Anda.` |
| Foto disimpan sukses | `Foto <Entitas> berhasil diperbarui.` contoh: `Foto Jenis Produk berhasil diperbarui.` |
| Foto dihapus sukses | `Foto <Entitas> berhasil dihapus.` contoh: `Foto Jenis Produk berhasil dihapus.` |
| Larangan demosi mandiri | `Tidak dapat mengubah peran akun Anda sendiri.` |

Dilarang: `Sukses!`, `Berhasil!`, `Oops`, `Error occurred`, `Something went wrong`.

### 10.5 Pesan Validasi Form

Struktur baku: `<Nama kolom> wajib diisi.` / `<Nama kolom> minimal <N> karakter.` / `<Nama kolom> tidak boleh kurang dari 0.`

| Aturan | Teks Baku |
|---|---|
| Wajib diisi | `<Kolom> wajib diisi.` |
| Angka negatif | `<Kolom> tidak boleh kurang dari 0.` |
| Maksimum | `<Kolom> maksimal <N> karakter.` |
| Format salah | `Format <kolom> tidak sesuai.` |
| Duplikat | `<Kolom> sudah dipakai.` |

Catatan teknis: pesan validasi backend saat ini masih default Inggris karena belum ada direktori `lang/` dan belum ada metode `messages()` di `app/Http/Requests/`. Menambahkan berkas bahasa Indonesia adalah pekerjaan tersendiri di luar cakupan kamus ini.

### 10.6 Keadaan Memuat

Dilarang menampilkan teks `Loading...` pada tombol. Tombol yang sedang bekerja memakai spinner tanpa mengubah lebar tombol. `AGENTS.md` melarang efek gulung angka KPI ala mesin slot; angka tampil instan sejak frame pertama (`DESIGN.md` Bab 10).

---

## 11. Konvensi Kode vs Konvensi Antarmuka

Kosakata antarmuka dan kosakata kode **berbeda wujud** dan tidak perlu disamakan.

| Lapisan | Konvensi | Contoh |
|---|---|---|
| Kolom basis data | `snake_case` | `nama_lahan`, `total_stok_ton`, `chapter_pasar_id` |
| Relasi & properti model PHP | `camelCase` | `$lahan->namaLahan`, `$penanaman->tanggalTanam` |
| Kelas PHP & komponen React | `PascalCase` | `ChapterPasarController`, `ChapterPasarPage.tsx` |
| Variabel, fungsi, props TS | `camelCase` | `filteredChapters`, `onViewDetail` |
| Konstanta & enum | `SCREAMING_SNAKE_CASE` | `STATUS_PENGAJUAN`, `USER_ROLES.PETANI` |
| Label antarmuka | Bahasa Indonesia baku | `Perlu Verifikasi` |

Aturan terjemahan kolom ke label:

| Kolom DB | Label Antarmuka |
|---|---|
| `nama` | `Nama` |
| `nama_lahan` | `Lahan` |
| `nama_jenis` | `Jenis Produk` |
| `nama_kategori` | `Kategori Produk` |
| `nama_sub_bidang` | `Sub Bidang` |
| `nama_bidang` | `Bidang` |
| `total_petani` | `Petani Mitra` |
| `total_lahan` | `Lahan` |
| `total_luas_lahan` | `Luas Lahan (m²)` |
| `total_stok_ton` | `Stok Siap Panen (Ton)` |
| `pending_count` | `Perlu Verifikasi` |
| `status_lahan` | `Status Lahan` |
| `tanggal_tanam` | `Tanggal Tanam` |
| `umur_hst` | `Umur Tanaman` |
| `estimasi_panen` | `Estimasi Panen` |
| `progress_tanam` | `Progres` |
| `harga` | `Harga Satuan` |
| `harga_satuan` | `Harga Satuan` |
| `total_harga` | `Total Harga` |
| `dibuat_oleh` | `Dibuat Oleh` |
| `detail_pesanan` | `Rincian Produk Dipesan` / `Rincian Jenis Produk` |
| `jumlah` | `Kuantitas` / `Jumlah` |
| `created_at` | `Terdaftar` |
| `updated_at` | `Terakhir Diperbarui` |

Perhatikan: kolom DB dan identifier kode `progress*` (`progress_tanam`, `getProgressColorTokens`, `progress-bar-continuous`, `hitungProgress()`) **tidak diubah**, tetapi **label antarmuka wajib `Progres`** (Indonesia).

Aturan umum: **kata Inggris pada identifier kode tidak pernah menjadi alasan mengubah kode.** Yang diganti hanya string yang dirender ke layar. Bila ragu, tanyakan: apakah string ini akan terbaca pengguna? Kalau tidak, jangan sentuh.

---

## 12. Daftar Istilah Terlarang (Ringkas)

Satu tabel untuk audit cepat. Bila menemukan istilah di kolom kiri pada kode antarmuka, ganti ke kolom kanan.

**Peringatan penting:** tabel ini hanya berlaku untuk **teks yang dirender ke pengguna** — label, judul, tombol, placeholder, tooltip, toast, header CSV. Ia **tidak** berlaku untuk identifier kode: nama variabel, nama fungsi, nama kelas CSS, nama kolom basis data, dan nama berkas. `progress_tanam`, `getProgressColorTokens`, `progress-bar-continuous`, dan `pending_count` semuanya **sah** dan tidak boleh diubah.

| Terlarang | Ganti |
|---|---|
| `Komoditas` | `Jenis Produk` |
| `Overview` | `Ringkasan` |
| `Dashboard` (sebagai label) | `Ringkasan` |
| `Beranda` (untuk halaman internal) | `Ringkasan` |
| `Petani Binaan`, `Petani Terbina`, `Mitra` | `Petani Mitra` |
| `Pending` | `Perlu Verifikasi` atau `Diajukan` (sesuai konteks status) |
| `Menunggu Verifikasi` | `Perlu Verifikasi` |
| `Berkas` (satuan pengajuan) | `Pengajuan` |
| `Cakupan Wilayah`, `Wilayah Binaan`, `Kecamatan Binaan` | `Kecamatan` |
| `Admin Penanggung Jawab` | `Penanggung Jawab` |
| `Jumlah Lahan` | `Lahan` |
| `Jumlah Kecamatan` | `Kecamatan` |
| `Petani Terdaftar` | `Petani Mitra` |
| `Total Stok` | `Stok` |
| `Total Panen` (kartu metrik pada `/statistik`) | hapus — lihat Bab 3 |
| `Nama Chapter` | `Chapter` |
| `Pasokan Tercatat` | `Siap Panen` |
| `Terdaftar Aktif` | hapus |
| `Titik Distribusi` | hapus |
| `Edit` (label UI) | `Ubah` |
| `Unduh CSV` | `Ekspor CSV` |
| `Approve`, `ACC`, `Valid` | `Setujui` |
| `Reject`, `Decline` | `Tolak` |
| `Create`, `Update`, `Delete`, `Submit`, `Save`, `Submit` | `Tambah`, `Ubah`, `Hapus`, `Simpan` |
| `Buat Pesanan` | `Tambah Pesanan` |
| `OK`, `Ya`, `Tidak`, `Klik di Sini`, `Proses` | verba spesifik atau `Batal` / `Hapus` |
| `User`, `Member`, `Anggota` | `Pengguna` atau `Petani Mitra` |
| `Log in`, `Log out` | `Masuk`, `Keluar` |
| `Filter`, `Sort`, `Search` | `Saring`, `Urutkan`, `Cari` |
| `Master Data`, `Record`, `Entity`, `Item` | nama entitas sebenarnya |
| `Ready Stock`, `Ready` | `Tersedia` |
| `On Progress`, `In-Progress` | `Menunggu Panen` |
| `Unverified` | `Belum Verifikasi` |
| `Nonaktif` | `Inaktif` |
| `Sukses!`, `Berhasil!` | `<Entitas> berhasil <verba>.` |
| `Loading...`, `Mohon tunggu...` | spinner tanpa teks |

---

## 13. Lampiran A — Catatan Drift Terukur

Diukur pada basis kode saat kamus ini ditulis. Angka ini adalah potret satu waktu, bukan target. Berguna untuk memprioritaskan penyelarasan.

Kolom **Tipe** wajib dibaca lebih dulu. Istilah bertipe `kode` **tidak boleh disentuh** — ia identifier program, bukan teks yang dibaca pengguna. Salah membaca kolom ini adalah cara tercepat merusak program.

| Istilah | Kemunculan | Tipe | Tindakan |
|---|---|---|---|
| `Komoditas` | 48 | antarmuka | → `Jenis Produk` |
| `Pending` | 93 | kode | jangan disentuh; `pending_count` adalah nama kolom DB |
| `Progress` | 49 | kode | jangan disentuh; semuanya `getProgressColorTokens`, `progress_tanam`, `progress-bar-continuous`, `hitungProgress()` |
| `Mitra` (termasuk varian `Terbina`) | 36 | campur | periksa satu per satu; hanya teks tampilan yang diganti |
| `Petani Mitra` (sudah benar) | 33 | antarmuka | pertahankan |
| `Pasokan` | 24 | antarmuka | tinjau; sebagian sah sebagai kata umum |
| `Siap Panen` | 17 | antarmuka | pertahankan sebagai subtitle kolom Stok, bukan badge status |
| `Perlu Verifikasi` (sudah benar) | 15 | antarmuka | pertahankan |
| `Overview` | 14 | antarmuka | → `Ringkasan` |
| `Ringkasan` (sudah benar) | 12 | antarmuka | pertahankan |
| `Belum ditugaskan` (sudah benar) | 4 | antarmuka | pertahankan |
| `Menunggu Verifikasi` | 3 | antarmuka + URL | → `Perlu Verifikasi` |
| `Statistik Daerah` | 0 | antarmuka | → `Statistik` (dialihkan ke `/statistik` pada Hero, QuickAccess, & Navigasi) |

**Koreksi riwayat:** draf pertama lampiran ini mencatat `Progress 49 → Progres`. Itu keliru. Penyapuan ulang menunjukkan seluruh 49 kemunculan `Progress` adalah identifier kode, sedangkan label antarmuka sudah berbahasa Indonesia sejak awal (`Progres Panen`, `Progres Siklus Tanam`, `Progres Masa Tanam`, header CSV `Progres (%)`). Tidak ada satu pun yang perlu diubah. Pelajaran yang berlaku umum: **hitung dulu, golongkan tipenya, baru tentukan tindakan** — jangan menyapu berdasarkan kemiripan kata.

---

## 14. Lampiran B — Checklist Audit Sebelum Commit

Sebelum menutup pekerjaan yang menyentuh antarmuka, periksa:

1. Label baru sudah dicek terhadap Bab 2, 3, 4, 5, 6.
2. Header kolom tabel sama persis dengan header CSV di `exportToCsv`.
3. `title`, `placeholder`, `aria-label`, dan tooltip memakai istilah baku.
4. Tidak ada teks ALL-CAPS di luar identifier teknis.
5. Angka bisnis memakai `tabular-nums`; `font-mono` hanya untuk identifier mesin.
6. Satuan disertakan dengan spasi: `12,5 Ton`, `12.000 m²`.
7. Tidak ada sinonim ganda dalam satu halaman.
8. Keadaan kosong mengikuti pola Bab 10.2.
9. Tidak menambah subtitle dekoratif tanpa nilai operasional.
10. Istilah terlarang di Bab 12 tidak muncul pada teks antarmuka.
11. Setiap teks entitas yang dapat dibuka halamannya sudah menjadi tautan lewat `EntityLink`, bukan teks pasif.
12. Tautan entitas tidak menyertakan `search` bila `id`-nya ada, dan tidak menunjuk halaman yang sedang dibuka.

---

## 15. Lampiran C — Berkas Rujukan Kode

| Berkas | Isi |
|---|---|
| `resources/js/constants/statuses.ts` | Semua enum status, tipe, dan label turunan |
| `resources/js/constants/roles.ts` | Enum peran dan `formatRole()` |
| `resources/js/constants/params.ts` | Kunci dan nilai parameter URL (Bab 16) |
| `resources/js/constants/entity-links.ts` | Registri tautan entitas: halaman tujuan, peran, tujuan alternatif, label aksesibilitas |
| `resources/js/components/entity-link.tsx` | Primitif teks entitas yang menjadi tautan |
| `resources/js/constants/routes.ts` | `APP_ROUTES`, peta rute navigasi |
| `resources/js/components/dashboard/data-table.tsx` | Komponen tabel bersama |
| `resources/js/components/dashboard/stat-card.tsx` | Kartu metrik bersama |
| `resources/js/components/dashboard/slide-over-drawer.tsx` | Kerangka drawer bersama |
| `resources/js/lib/utils.ts` | `exportToCsv`, `cleanKecamatan`, pemformat |
| `resources/js/constants/filters.ts` | Teks chip penyaring aktif dan pesan sasaran tautan yang tidak ditemukan |
| `resources/js/components/dashboard/active-filter-chips.tsx` | Chip penyaring aktif: yang bisa dilepas dan yang statis (lingkup) |
| `resources/js/components/dashboard/focus-target-notice.tsx` | Pemberitahuan saat tautan entitas mendarat tanpa barisnya |
| `resources/js/lib/filter-aktif.ts` | `penyaringUrlTanpaKontrol()`: pendeteksi penyaring URL tanpa kontrol |
| `AGENTS.md` | Aturan bahasa, rupa huruf, konvensi penamaan |
| `DESIGN.md` | Bab 8 kosakata, Bab 9 densitas, Bab 10 animasi |

Bila kamus ini dan kode berselisih, **kamus ini yang benar** dan kode yang harus diselaraskan.

---

## 16. Nilai Parameter URL

Nilai parameter URL **juga** kosakata. Ia muncul di bilah alamat, tersalin ke pesan tim, tersimpan sebagai bookmark, dan dibaca mesin analitik. Karena itu ia tunduk pada aturan yang sama: satu konsep, satu nama.

Parameter baku:

| Parameter | Fungsi | Nilai Baku |
|---|---|---|
| `search` | Kata kunci pencarian | teks bebas |
| `id` | Sorot/`deep-link` ke satu baris | UUID |
| `tab` | Tab aktif | lihat tabel per halaman di bawah |
| `seksi` | Seksi konten aktif pada halaman berseksi | `tanaman`, `bibit` |
| `sort` | Urutan baris | `{kolom}_{asc\|desc}` |
| `page` | Nomor halaman daftar | bilangan bulat ≥ 1 |
| `focus` | Sorot elemen setelah halaman terbuka | `ubah` |
| `tahun` | Filter tahun statistik publik | integer 4 digit (mis. `2026`) |
| `bulan` | Filter bulan statistik publik | integer 1–12 |

### Tautan Entitas

Teks entitas di antarmuka — nama lahan, kecamatan, chapter, petani, jenis produk, dan entitas lain — **wajib** menjadi tautan ke halaman pemilik entitas itu. Sumber tunggalnya registri `resources/js/constants/entity-links.ts`; dilarang menulis pola URL entitas langsung di komponen.

Aturan yang mengikat:

- **`id` otoritatif.** Saat id entitas diketahui, tautan hanya mengirim `id`. `search` **dilarang** menyertai `id`: halaman tujuan menyaring dengan pola OR (`matchName || matchId`), sehingga entitas lain bernama sama ikut lolos, baris target kehilangan penanda, dan pengguna harus menebak barisnya.
- **`search` hanya saat tanpa id.** Bila entitas tidak punya id, `search` boleh dikirim sebagai penunjuk tunggal. Tautan seperti itu menyempitkan daftar dan **tidak** menjamin baris target muncul.
- **Backend pembentuk URL tunduk pada aturan yang sama.** Hasil pencarian global (`GlobalSearchService`) juga hanya mengirim `id`, dan penyaring kategorinya wajib sepadan dengan penjaga rute di `routes/web.php` — entitas yang halamannya dijaga `role:super_admin,admin_pusat` dilarang muncul pada hasil pencarian AdminChapter, dan kategori `Pesanan` dilarang muncul pada hasil pencarian Petani.
- **Baris target dijaga.** Penyaring tab, pemilih induk, dan kata kunci pencarian **dilarang** membuang baris yang ditunjuk `id`. Gunakan `withFocusRow()` di `resources/js/lib/utils.ts`.
- **Halaman target ikut menyesuaikan.** Tabel berpindah ke halaman yang memuat baris target dan menyorotnya (`row-focus-flash`), sehingga `id` tidak pernah mendarat di halaman kosong.
- **Peran menentukan.** Tautan tidak dirender untuk peran yang halaman tujuannya terlarang. Entitas tanpa halaman sendiri pada suatu peran memakai tujuan alternatif di registri — contoh Petani Mitra diarahkan ke seksi Ringkasan (`/dashboard?tab=lahan&id=`), bukan ke Data Lahan.
- **Label aksesibilitas** memakai pola `Buka <entitas> terkait`, contoh `Buka lahan terkait`, `Buka petani mitra terkait`, `Buka pesanan terkait`. Nama entitas tetap menjadi nama aksesibilitas tautan; `aria-label` dilarang karena menenggelamkan nama entitas di pembaca layar.
- **Prefiks tampilan ikut ke dalam tautan.** Bila nilai yang ditampilkan berawalan (`Kec. Ajibarang`, `Chapter Banyumas`), seluruh nilai itu yang dibungkus tautan — bukan hanya namanya — karena prefiks itu bagian dari nilai hasil pembersihan (Bab 9.4). Label kolom tetap di luar tautan.
- Tautan **dilarang** menunjuk halaman yang sedang dibuka (baris menaut ke dirinya sendiri).
- **Halaman publik dilarang menautkan entitas ke dashboard.** Katalog publik dibuka tanpa login dan tanpa peran, jadi tautan entitas di sana hanya akan menampilkan teks mati — dan menyingkap rute internal ke pengunjung. Halaman publik menautkan dirinya sendiri (`/katalog/{id}`), bukan entitas di dalamnya.
- **Teks entitas milik pengguna sendiri tidak ditautkan.** Nama akun dan chapter pada halaman Pengaturan Akun serta judul Ringkasan Chapter adalah konteks "milik saya", bukan ajakan menjelajah; menautkannya juga akan mengarahkan petani ke halaman yang bukan haknya.
- **Tanpa hak akses, tautan tidak dirender.** Bukan disembunyikan labelnya, melainkan elemennya tidak ada — termasuk tombol aksi ("Tinjau Laporan") dan tautan "lihat selengkapnya" pada drawer. Penjaganya mengikuti `roles` dan `fallback` registri, atau penjaga rute pada backend.

### Penyaring Terlihat (Chip Baris Alat)

Daftar yang sudah disaring tanpa satu pun kontrol di layar adalah tautan mati yang tidak diumumkan: pengguna melihat daftar pendek, tidak tahu sebabnya, dan tidak punya cara melepasnya. Karena itu setiap penyaring yang bekerja **wajib** punya wujudnya di baris alat, lewat chip:

- **Setiap penyaring aktif tampil sebagai chip.** Berlaku untuk penyaring yang bekerja dari parameter URL tanpa kontrol di halaman itu (`id`, `chapter_pasar_id` peninggalan tautan lama, `kecamatan`) maupun dari lingkup peran. Sumbernya `resources/js/lib/filter-aktif.ts` untuk penyaring URL, dan data yang sudah ada di halaman untuk lingkup peran.
- **Chip penyaring bisa dilepas.** Tombol lepasnya menghapus parameter itu dari URL dan mengembalikan halaman ke halaman pertama. Chip yang tidak bisa dilepas bukan chip, melainkan label.
- **Lingkup peran memakai chip statis.** Admin Chapter tidak memilih chapter miliknya; daftarnya memang sudah dibatasi. Chip `Lingkup: Chapter: <nama>` menjelaskan batas itu, tanpa tombol lepas; yang tidak bisa diubah tidak boleh tampak seperti bisa diubah.
- **Teks chip mengikuti satu pola:**
  - `Saring: <Penyaring>: <nilai>` — contoh `Saring: Kecamatan: Kec. Ajibarang`, `Saring: Bidang: Pertanian`.
  - `Lingkup: <Penyaring>: <nilai>` — contoh `Lingkup: Chapter: Banyumas`.
  - Nama `<Penyaring>` memakai nama entitas dari Bab 2 apa adanya (`Chapter`, `Kecamatan`, `Lahan`, `Petani Mitra`, `Bidang`, `Sub Bidang`, `Kategori Produk`, `Jenis Produk`). Status memakai label baku Bab 5.
  - Nilai yang tidak terbaca dari data tampil sebagai `Data tidak terbaca`. UUID mentah dilarang muncul di chip.
- **Penyaring lewat URL menampilkan nama, bukan nilainya.** `?chapter_pasar_id=<uuid>` tampil sebagai `Saring: Chapter: Banyumas`, bukan UUID-nya, selama entitas itu ada di data halaman.
- **Nilai penyaring ditampilkan menonjol.** Di dalam chip, awalan (`Saring:`/`Lingkup:`) dan nama penyaring tetap redup, sedangkan nilainya dinaikkan ke warna teks utama dan dipotong dengan elips bila panjang. Nilai itu bagian yang dibaca orang; awalan hanya menemaninya.
- **Sasaran tautan yang tidak ada diberitahukan.** Bila `id` tidak ada di data halaman — entitasnya terhapus, atau penyaring lingkup peran membuangnya — tampilkan pesan Bab 10.4 `Data yang dituju tidak ditemukan atau di luar lingkup akses Anda.`, lalu bersihkan `id` dari URL agar sorotan yang tidak pernah muncul tidak menetap di bilah alamat. Diam adalah pilihan yang dilarang, karena kegagalan tautan tidak bisa dibedakan dari daftar kosong.

### Nilai `tab` per Halaman

| Halaman | Nilai `tab` yang Sah |
|---|---|
| Data Siklus Tanam | `Semua`, `Tersedia`, `Menunggu Panen` |
| Data Bibit Pohon | `Semua`, `Disetujui`, `Diajukan`, `Ditolak` |
| Data Lahan | `Semua`, `Aktif`, `Belum Verifikasi`, `Inaktif` |
| Pusat Pelaporan | `Perlu Verifikasi`, `Selesai`, `Ditolak` |
| Ringkasan Petani Mitra | `siklus`, `lahan`, `pengajuan` |

Nilai `tab` **memakai label antarmuka apa adanya** (Kapital di awal kata) untuk tab yang berbasis status, dan huruf kecil untuk tab yang berbasis seksi halaman. Ini disengaja: tab status sudah punya nama baku di Bab 5, dan mengulangnya sebagai label adalah bentuk konsistensi, bukan duplikasi.

### Nilai `seksi` per Halaman

Parameter `seksi` kini dihentikan setelah pemisahan `Bibit Pohon` ke halaman mandiri `/dashboard/bibit-pohon`. Bila parameter mundur `seksi=bibit` dipanggil pada `/dashboard/siklus-tanam`, controller mengalihkannya (`302 Redirect`) langsung ke rute `dashboard.bibit-pohon`.

### Nilai `sort`

Pola baku: `{kolom}_{arah}`. Arah hanya `asc` atau `desc`.

| Contoh | Arti |
|---|---|
| `nama_asc` | Nama A–Z |
| `tanggal_desc` | Tanam terbaru |
| `stok_desc` | Stok terbanyak |
| `progres_desc` | Progres tertinggi |

`{kolom}` memakai nama kolom basis data apa adanya (`nama`, `tanggal`, `stok`, `harga`, `total_harga`, `jumlah`, `progres`, `populasi`, `luas`, `kode`, `id`, `waktu`, `role`, `tipe`, `durasi`, `kecamatan`, `petani`, `sub_bidang`, `jenis`, `siklus`, `katalog`). Nilai `sort` **tidak** diterjemahkan — ia milik lapisan mesin, dan terjemahannya ada di `label:` pasangannya.

### Aturan

- `focus=edit` **dilarang**; gunakan `focus=ubah`. Nilai `edit` pada parameter publik adalah pelanggaran kamus yang sama dengan `title="Edit"` pada Bab 6.
- Nilai parameter dilarang ditulis sebagai literal yang tersebar. Ia harus berasal dari satu berkas konstanta bersama (`resources/js/constants/params.ts`) agar tidak ada dua halaman yang mengeja konsep sama dengan nilai berbeda.
- Menambah nilai `tab` baru berarti menambah baris di tabel ini pada komit yang sama.
- Nilai `page` yang bernilai `1` **dilarang** ditulis ke URL; halaman pertama adalah keadaan tanpa parameter. Perubahan nomor halaman wajib tercatat di URL, bukan hanya di state komponen.
- Lampiran A (Bab 13) wajib menandai istilah bertipe `URL` secara terpisah dari `antarmuka` dan `kode`, karena mengubah nilai URL memutus `deep-link` dan biasanya menuntut perubahan berkas tes.
