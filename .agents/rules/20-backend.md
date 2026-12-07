---
trigger: glob
globs: "app/**/*.php, routes/**/*.php, database/**/*.php, config/**/*.php"
description: "Aturan berkas backend PHP/Laravel: dokumen pemilik per jenis perubahan dan kontrak data."
---

# Berkas Backend

Dokumen pemilik per jenis perubahan:

| Yang berubah | Dokumen wajib |
|---|---|
| rute, controller, FormRequest, middleware | `docs/api/routes-*.md` |
| model, migrasi, enum | `docs/DOMAIN_MODEL.md` |
| policy, aksi, peran | `docs/ROLES_WORKFLOW.md` |
| config, driver, versi | `docs/ARCHITECTURE.md` |

Kontrak yang tidak boleh dilanggar:

- Pengajuan bersifat **staged approval** — tulis ke tabel final hanya setelah `disetujui`.
- Registrasi berjenjang sesuai hierarki peran.
- Validasi di FormRequest, bukan di controller.
- Komentar dan pesan kesalahan berbahasa Indonesia.

Gaya: PSR-12, `use` alfabetis, PHPStan Level 8. Detail: `docs/RULES.md` bagian 3.
