---
scope: roles-workflow
canonical-for: ["peran pengguna", "hierarki registrasi", "alur login", "alur pengajuan", "use case"]
sources: ["app/Models/User.php", "app/Http/Middleware/RoleMiddleware.php", "routes/web.php", "app/Policies/BibitPohonPolicy.php"]
last-verified: 2026-11-13
---

# Peran Pengguna & Alur Kerja

> Matriks izin lengkap ada di `api/README.md` §3. Berkas ini fokus pada hierarki peran, registrasi berjenjang, dan alur utama.

---

## 1. Peran & Hierarki Registrasi

Empat peran dengan hierarki registrasi berjenjang.

| Peran | Level | Kewenangan | Method kunci |
|---|---|---|---|
| **SuperAdmin** | tertinggi | Akses penuh ke seluruh fitur, termasuk seluruh kewenangan AdminPusat & AdminChapter. Meregistrasi Admin Pusat, Admin Chapter, dan Petani. Membuat pesanan produk katalog. Menghapus record bibit pohon. | `kelolaAkunAdmin()`, `buatPesanan()`, `hapusBibitPohon()` |
| **AdminPusat** | menengah | Meregistrasi Petani sekaligus memilihkan chapter-nya. Mengelola wilayah, chapter, kecamatan, petani, dan approval. Mengedit data chapter & kecamatan secara global; keputusan approvalnya **override dan final** terhadap AdminChapter, berlaku lintas chapter. Membuat pesanan produk katalog. Menghapus record bibit pohon. | `kelolaWilayah()`, `kelolaChapter()`, `kelolaKecamatan()`, `kelolaPetani()`, `approvePengajuan()`, `buatPesanan()`, `hapusBibitPohon()` |
| **AdminChapter** | menengah | Meregistrasi Petani yang otomatis masuk ke chapter miliknya. Mengelola chapter & data petani, approve/reject pengajuan. Membuat pesanan produk katalog di chapter-nya. Mengelola bibit pohon di chapter-nya (dilarang menghapus bibit). | `kelolaChapter()`, `kelolaPetani()`, `approvePengajuan()`, `buatPesanan()` |
| **Petani** | terendah | Tidak bisa meregistrasi peran lain. Input penanaman dan mengajukan pengajuan. Dilarang membuat pesanan (`buatPesanan()` bernilai false / 403). Bersifat report-only untuk bibit pohon (hanya dapat melihat bibit di lahannya dan mengajukan laporan pertumbuhan via pengajuan; dilarang menambah, mengubah, atau menghapus bibit secara langsung). | `inputPenanaman()`, `ajukanPengajuan()` |

Semua peran turunan dari kelas abstrak **Pengguna** (`id: uuid`, `nama: string`, `password: string`, `login(): bool`). Khusus role **Petani**, ada atribut tambahan `kelompok_tani: ?string` (nullable) berisi afiliasi kelompok tani binaan.

> [!IMPORTANT]
> Jangan izinkan role rendah meregistrasi role setara/lebih tinggi. Hierarki registrasi mengikuti tabel di atas.
> Kebijakan Hapus Bibit Pohon: Hanya Super Admin dan Admin Pusat yang dapat menghapus bibit pohon. Admin Chapter dan Petani dilarang menghapus (HTTP 403). Petani dilarang melakukan store/update/destroy bibit langsung.

---

## 2. Alur Login

1. Pengguna input kredensial → sistem verifikasi.
2. Jika **tidak valid** → tampilkan pesan error → kembali ke form input.
3. Jika **valid** → sistem cek role → arahkan ke dashboard sesuai role: Dashboard Superadmin, Admin Pusat, Admin Chapter, atau Petani.

Detail autentikasi (Fortify, 2FA, passkey) ada di `api/README.md` §2.

---

## 3. Alur Pengajuan (Staged Approval)

Jenis pengajuan: **Ajukan Laporan Tanam**, **Ajukan Laporan Panen**, **Ajukan Perubahan Data** (dan Laporan Bibit).

1. Petani login → menu pengajuan → pilih jenis pengajuan.
2. Petani minta approval → sistem simpan data **sementara** dengan status `diajukan` (belum masuk tabel final).
3. Admin (AdminChapter/AdminPusat) verifikasi.
4. Jika **disetujui** (`disetujui`) → data disimpan permanen ke database.
5. Jika **tidak disetujui** (`ditolak`) → proses berakhir, data tidak disimpan ke database.

> [!IMPORTANT]
> **Implikasi teknis:** gunakan mekanisme staging/status (`status` pada model `Pengajuan`: `diajukan`, `disetujui`, `ditolak`) alih-alih langsung menulis ke tabel final — data final baru ditulis setelah status disetujui admin. Rute & body request ada di `api/routes-pengajuan.md`.

---

## 4. Use Case (Ringkasan)

### Sistem Etape (level pusat/chapter)

- **AdminChapter**: menyetujui pengajuan, menolak pengajuan (`«extend»` dari menyetujui), mengelola data petani, mengelola etalase chapter, membuat pesanan produk katalog.
- **AdminPusat**: mengelola etalase kabupaten, mengelola produk kabupaten; approve/reject pengajuan lintas chapter — keputusannya **override dan final**, membuat pesanan produk katalog lintas chapter.
- **SuperAdmin**: mengelola etalase kabupaten, mengelola produk kabupaten, mengelola akun pengguna, membuat pesanan produk katalog; akses penuh (seluruh kewenangan AdminPusat & AdminChapter).
- Hampir semua use case `«include»` **Autentikasi pengguna**.

### Sistem Etalase Level Chapter (publik/pengunjung)

- **Pengunjung** (tanpa login): melihat list produk chapter, melihat list lahan chapter → keduanya `«include»` mengunjungi lokasi chapter (kemungkinan integrasi peta/maps).
- **Petani**: input data laporan, mengajukan perubahan data → keduanya `«include»` autentikasi.
- **AdminChapter**: approve pengajuan.

> Catatan: ada halaman etalase publik yang bisa diakses **tanpa login** (melihat produk & lahan chapter), terpisah dari dashboard internal yang butuh autentikasi.
