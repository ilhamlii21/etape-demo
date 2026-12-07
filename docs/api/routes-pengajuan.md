---
scope: api/routes-pengajuan
canonical-for: ["rute pengajuan", "approve/reject pengajuan", "alur verifikasi"]
sources: ["routes/web.php", "app/Http/Controllers/PengajuanPenanamanController.php"]
last-verified: 2026-09-25
---

# Rute Pengajuan & Verifikasi

> Alur *staged approval*: pengajuan disimpan sementara berstatus `diajukan`, baru ditulis final saat admin menyetujui. Konteks peran ada di `../ROLES_WORKFLOW.md`.

---

## Pengajuan oleh Petani

| Method | URL | Nama Rute | Middleware | Deskripsi |
|--------|-----|-----------|------------|-------------|
| `POST` | `/pengajuan/perubahan-data` | `pengajuan.perubahan-data` | `auth`, `verified`, `role:petani` | Ajukan perubahan data |
| `POST` | `/pengajuan/laporan-panen` | `pengajuan.laporan-panen` | `auth`, `verified`, `role:petani` | Ajukan laporan panen |
| `POST` | `/pengajuan/laporan-tanam` | `pengajuan.laporan-tanam` | `auth`, `verified`, `role:petani` | Ajukan laporan tanam |
| `POST` | `/pengajuan/laporan-bibit` | `pengajuan.laporan-bibit` | `auth`, `verified`, `role:petani` | Ajukan laporan bibit |

### Perubahan Data — Body

```typescript
{
  penanaman_id: string;     // required, UUID penanaman valid
  data_baru: {
    nama_jenis?: string;        // nullable, max:255
    jenis_id?: string;          // nullable, UUID jenis_produk valid
    tanggal_tanam?: string;     // nullable, date
    populasi?: number;          // nullable, integer, min:1
  };
}
```

> [!IMPORTANT]
> **Otorisasi:** Petani harus memiliki penanaman tersebut (diperiksa via `lahan.user_id`). Backend otomatis menangkap `data_lama` (nilai saat ini) sebelum menyimpan pengajuan. Field `data_baru` memakai nama kolom baru: `nama_jenis` dan `jenis_id`.

### Laporan Panen — Body

```typescript
{
  penanaman_id: string;     // required, UUID penanaman valid
  lahan_id?: string;        // nullable, UUID lahan valid (default lahan penanaman)
  tanggal_laporan?: string; // nullable, date (default hari ini)
  jumlah_panen: number;     // required, numeric, min:0.01
  foto_url?: string;        // nullable, string URL, max:2048
  catatan?: string;         // nullable, string, max:1000
}
```

> **Otorisasi:** Cek kepemilikan sama — petani harus memiliki penanaman via lahan.

### Laporan Tanam — Body

```typescript
{
  penanaman_id: string;     // required, UUID penanaman valid
  lahan_id?: string;        // nullable, UUID lahan valid (default lahan penanaman)
  tanggal_laporan: string;  // required, date
  foto_url?: string;        // nullable, string URL, max:2048
  catatan?: string;         // nullable, string, max:1000
}
```

> **Otorisasi:** Cek kepemilikan sama — petani harus memiliki penanaman via lahan.

### Laporan Bibit — Body

```typescript
{
  bibit_id: string;         // required, exists:bibit_pohon,id
  lahan_id?: string;        // nullable, exists:lahan,id (default lahan bibit)
  tanggal_laporan?: string; // nullable, date (default hari ini)
  foto_url?: string;        // nullable, string URL (http/https), max:2048
  catatan?: string;         // nullable, string, max:1000
}
```

> **Otorisasi:** Petani harus memiliki bibit via lahan (`bibit.lahan.user_id === user.id`) dan lahan harus berstatus `aktif`. Tipe pengajuan `laporan_bibit`. Saat disetujui, `laporanBibit.bibitPohon` diperbarui dari data laporan.

---

## Aksi Verifikasi Admin

| Method | URL | Nama Rute | Middleware | Deskripsi |
|--------|-----|-----------|------------|-------------|
| `POST` | `/pengajuan/{pengajuan}/approve` | `pengajuan.approve` | `auth`, `verified`, `role:super_admin,admin_pusat,admin_chapter` | Setujui pengajuan |
| `POST` | `/pengajuan/{pengajuan}/reject` | `pengajuan.reject` | Sama | Tolak pengajuan |

### Perilaku Setujui

1. Cek `$user->approvePengajuan()` — abort 403 bila tidak berwenang
2. Cek status `diajukan` — flash error bila sudah diproses
3. Set `status` = `"disetujui"`, `disetujuiOleh` = UUID verifikator, `resolved_at` = `now()`
4. Bila `tipe_pengajuan` = `"perubahan_data"`: otomatis terapkan `data_baru` ke record `Penanaman` target
5. Kembalikan `redirect()->back()` + flash sukses

### Perilaku Tolak

1. Cek `$user->approvePengajuan()` — abort 403 bila tidak berwenang
2. Cek status `diajukan` — flash error bila sudah diproses
3. Set `status` = `"ditolak"`, `disetujuiOleh` = UUID verifikator, `resolved_at` = `now()`
4. Tidak ada perubahan data
5. Kembalikan `redirect()->back()` + flash sukses

> [!NOTE]
> Kedua aksi memeriksa `$pengajuan->status !== StatusPengajuan::DIAJUKAN` — bila sudah diproses, mengembalikan flash error: `"Pengajuan sudah diproses."`

### Diagram Alur Persetujuan Pengajuan

```mermaid
sequenceDiagram
    participant P as Petani
    participant BE as Backend
    participant A as Admin

    P->>BE: POST /pengajuan/perubahan-data
    Note over BE: Buat Pengajuan (diajukan)<br/>Simpan data_lama & data_baru<br/>di PerubahanData

    P->>BE: POST /pengajuan/laporan-panen
    Note over BE: Buat Pengajuan (diajukan)<br/>Simpan LaporanPanen dengan<br/>jumlah_panen, foto_url, catatan

    P->>BE: POST /pengajuan/laporan-tanam
    Note over BE: Buat Pengajuan (diajukan)<br/>Simpan LaporanTanam dengan<br/>tanggal_laporan, foto_url, catatan

    A->>BE: POST /pengajuan/{id}/approve
    Note over BE: Ubah status jadi disetujui<br/>Set resolved_at<br/>Terapkan data_baru bila perubahan_data
    BE-->>A: redirect + flash sukses

    A->>BE: POST /pengajuan/{id}/reject
    Note over BE: Ubah status jadi ditolak<br/>Set resolved_at<br/>Tanpa perubahan data
    BE-->>A: redirect + flash sukses
```

> Catatan: saat approve, `perubahan_data` menerapkan `data_baru`, sedangkan `laporan_bibit` memperbarui `laporanBibit.bibitPohon`. Entitas & enum pengajuan: `../DOMAIN_MODEL.md`.
