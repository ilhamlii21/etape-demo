---
paths:
    - "app/**/*.php"
    - "routes/**/*.php"
    - "database/**/*.php"
    - "config/**/*.php"
---

# Berkas Backend (PHP + Laravel)

Dokumen pemilik per jenis perubahan — peta mesinnya `docs-map.json`:

| Yang berubah | Dokumen wajib |
|---|---|
| rute, controller, FormRequest, middleware | `docs/api/routes-*.md` (+ `docs/api/README.md` bila menyentuh auth/RBAC) |
| model, migrasi, enum | `docs/DOMAIN_MODEL.md` |
| policy, aksi, peran | `docs/ROLES_WORKFLOW.md` |
| config, driver, versi | `docs/ARCHITECTURE.md` |

## Kontrak yang tidak boleh dilanggar

- Pengajuan bersifat **staged approval**: tulis ke tabel final hanya setelah status `disetujui`.
  Lihat `docs/ROLES_WORKFLOW.md`.
- Registrasi berjenjang sesuai hierarki peran: SuperAdmin → AdminPusat → AdminChapter → Petani.
- Validasi di FormRequest, bukan di controller.
- Komentar dan pesan kesalahan berbahasa Indonesia.

## Gaya

PSR-12, `use` terurut alfabetis, PHPStan Level 8 (relasi Eloquent bertipe, PHPDoc cocok runtime).
Rincian: `docs/RULES.md` bagian 3.
