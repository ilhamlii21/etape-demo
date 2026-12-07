# AGENTS.md — Backend (PHP)

Panduan tambahan untuk berkas di `app/`, `routes/`, `database/`. Aturan root di `../AGENTS.md` tetap berlaku; berkas terdekat ini menang bila berselisih.

## Konvensi

- **Model** di `app/Models/` (Eloquent). Relasi eksplisit + jaga mass-assignment (`$fillable`).
- **Controller** di `app/Http/Controllers/`; nilai kembalian `RedirectResponse`/`Inertia\Response` bertipe.
- **Form Request** di `app/Http/Requests/` untuk validasi; jangan validasi di controller.
- **Enum** backed string di `app/Enums/` (`StatusPengajuan`, `TipePengajuan`, `StatusLahan`, `StatusPenanaman`, `TipeJenisProduk`, `PolaPanen`, `MetodePerbanyakan`).
- **Policy** di `app/Policies/` (`PenanamanPolicy`, `BibitPohonPolicy`).
- **Service** di `app/Services/` (`GlobalSearchService`, `Sigaokmas`).

## Kontrak Data

- Pengajuan bersifat **staged approval**: tulis final hanya setelah `disetujui`; lihat `../docs/ROLES_WORKFLOW.md`.
- Registrasi berjenjang sesuai hierarki role; lihat `../docs/ROLES_WORKFLOW.md`.
- Skema entitas & enum: `../docs/DOMAIN_MODEL.md`. Rute & validasi: `../docs/api/`.

## Gaya & Verifikasi

- PSR-12, `use` alfabetis, PHPStan **Level 8**. Bila kode dan dokumen berselisih, kode yang benar — selaraskan dokumen.
- Komentar & pesan error **Bahasa Indonesia**.
- Perintah: `composer run lint:check && composer run types:check`; detail `../docs/RULES.md`.
