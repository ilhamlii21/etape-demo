---
scope: docs-index
canonical-for: ["peta dokumentasi", "routing dokumen per tugas"]
sources: ["AGENTS.md", "docs/"]
last-verified: 2026-11-26
---

# Indeks Dokumentasi ETAPE BMS

> Peta ini adalah **titik masuk** untuk AI Coding Agent. Baca baris tugas yang relevan, lalu buka **hanya** berkas yang ditunjuk. Jangan memuat seluruh `docs/` sekaligus.

Aturan kanonik: satu fakta hidup di **satu** berkas. Bila fakta muncul di dua tempat, ikuti kolom **Kanonik** pada tabel metadata dan berkas lain hanya menaut.

---

## 1. Peta Tugas ke Berkas

| Tugas / Pertanyaan | Buka |
|---|---|
| Memahami gambaran proyek, tujuan, bahasa | `AGENTS.md`, `docs/CONTEXT.md` |
| Menyentuh teks antarmuka (label, tombol, placeholder, header CSV, parameter URL) | `docs/KAMUS_KOSAKATA.md` |
| Merancang/mengaudit UI dashboard, tema, densitas, animasi, responsif, PWA | `docs/DESIGN.md` |
| Merancang/mengaudit UI halaman publik (beranda, katalog, 404), komposisi editorial | `docs/DESIGN_PUBLIC.md` |
| Menambah/ubah entitas, atribut, relasi, enum, ERD | `docs/DOMAIN_MODEL.md` |
| Tipe TypeScript untuk frontend | `docs/api/types.md` |
| Peran pengguna, hierarki registrasi, alur login/pengajuan, use case | `docs/ROLES_WORKFLOW.md` |
| Menambah rute/controller, alur request, prop Inertia, validasi | `docs/api/README.md` lalu berkas rute terkait |
| Rute publik (katalog, statistik, sigaokmas, beranda) | `docs/api/routes-public.md` |
| Rute halaman dashboard + prop per halaman | `docs/api/routes-dashboard.md` |
| Rute CRUD + body request + validasi | `docs/api/routes-crud.md` |
| Rute pengajuan + approve/reject + diagram alur | `docs/api/routes-pengajuan.md` |
| Stack, arsitektur, layer, folder, alur utama, gotchas | `docs/ARCHITECTURE.md` |
| Aturan bahasa, format/lint, CI, git/PR, perintah, larangan sentuh | `docs/RULES.md` |
| Baru menyiapkan mesin / menjalankan proyek | `README.md` |

Jika tugas menyentuh kode di `app/` atau `resources/js/`, baca juga `AGENTS.md` terdekat pada folder itu.

---

## 2. Metadata Berkas Dokumentasi

| Berkas | Cakupan (scope) | Kanonik untuk | Sumber | Terverifikasi |
|---|---|---|---|---|
| `AGENTS.md` | tier-0: aturan selalu-aktif + router dokumen | aturan wajib agen, mandat bahasa | — | 2026-11-17 |
| `README.md` | setup manusia | quickstart, konfigurasi `.env` | `composer.json`, `.env.example` | 2026-09-25 |
| `docs/INDEX.md` | peta dokumen | routing dokumen (berkas ini) | `docs/` | 2026-11-26 |
| `docs/CONTEXT.md` | gambaran proyek & domain | ringkasan proyek, ubiquitous language | `AGENTS.md`, SRS v1.3 | 2026-09-25 |
| `docs/ARCHITECTURE.md` | arsitektur & alur | stack, layer, folder, gotchas | `composer.json`, `routes/web.php` | 2026-11-13 |
| `docs/DOMAIN_MODEL.md` | model domain | entitas, atribut, relasi, enum, ERD | `app/Models/`, migrasi | 2026-11-13 |
| `docs/api/types.md` | tipe TypeScript | antarmuka TS model untuk frontend | `docs/DOMAIN_MODEL.md` | 2026-11-26 |
| `docs/BACKEND_API_DOCUMENTATION.md` | penunjuk | — (berkas pindahan lama) | — | 2026-09-25 |
| `docs/ROLES_WORKFLOW.md` | peran & alur kerja | peran, hierarki, alur login/pengajuan, use case | `routes/web.php`, policy | 2026-11-13 |
| `docs/RULES.md` | aturan kerja | perintah lint/type/test/CI, git/PR, larangan sentuh | `package.json`, `composer.json`, `ci.yml` | 2026-11-26 |
| `docs/KAMUS_KOSAKATA.md` | kosakata antarmuka | **seluruh teks antarmuka & parameter URL** | `resources/js/constants/` | 2026-11-26 |
| `docs/DESIGN.md` | spesifikasi desain dashboard | UI dashboard, tema, densitas, micro-craft, animasi, responsif, PWA | `docs/KAMUS_KOSAKATA.md`, `resources/js/components/`, `resources/css/app.css` | 2026-11-17 |
| `docs/DESIGN_PUBLIC.md` | spesifikasi desain publik | UI halaman publik (beranda, katalog, 404), komposisi editorial | `docs/DESIGN.md`, `docs/KAMUS_KOSAKATA.md`, `docs/api/routes-public.md` | 2026-11-17 |
| `docs/api/README.md` | API & auth | auth/Fortify, RBAC, prop global, konvensi | `routes/web.php`, `HandleInertiaRequests` | 2026-11-19 |
| `docs/api/routes-public.md` | rute publik | beranda, katalog, statistik, sigaokmas | `routes/web.php` | 2026-11-26 |
| `docs/api/routes-dashboard.md` | rute dashboard | halaman dashboard + prop | `app/Http/Controllers/DashboardController.php` | 2026-11-12 |
| `docs/api/routes-crud.md` | rute CRUD | CRUD + body + validasi | `app/Http/Controllers/`, `app/Http/Requests/` | 2026-11-13 |
| `docs/api/routes-pengajuan.md` | rute pengajuan | pengajuan + approve/reject | `PengajuanPenanamanController` | 2026-09-25 |
| `docs/PROJECT_DOCUMENTATION.md` | dokumentasi-teknis | ringkasan teknis lengkap, checklist pre-deployment, variabel environment produksi | `docs/ARCHITECTURE.md`, `docs/DOMAIN_MODEL.md`, `docs/api/`, `README.md` | 2026-10-21 |

Berkas aturan agent dan berkas mesin tidak berfrontmatter `docs/`, tapi tetap terdaftar di sini karena ia mengubah routing dokumen. Kolom lapis mengacu pada tabel penegakan di `RULES.md` bagian 7.2:

| Berkas | Lapis | Peran |
|---|---|---|
| `CLAUDE.md` | L1 | Impor `AGENTS.md` + penegakan khusus Claude Code |
| `opencode.json` | L1 | Pinning konteks (`instructions[]`) untuk OpenCode |
| `.agents/rules/*.md` | L1 | Rule Antigravity berfrontmatter `trigger` |
| `.claude/rules/*.md` | L1 | Rule Claude Code berpatokan `paths` |
| `.agents/hooks.json` | L2 | Hook Antigravity (`PreInvocation`, `PreToolUse`, `Stop`), termasuk `invoke_subagent` |
| `.claude/settings.json` | L2 | Hook Claude Code (termasuk matcher `Agent`) |
| `.codex/hooks.json` | L2 | Hook Codex (SessionStart, UserPromptSubmit, PreToolUse, SubagentStart, Stop) |
| `.opencode/plugins/docs-enforcer.ts` | L2 | Plugin penegak OpenCode (termasuk tool `task` dan fallback biner PHP) |
| `.githooks/pre-commit` | L3 | Gerbang commit lokal |
| `.github/workflows/docs-verify.yml` | L3 | Lint, tautan, rujukan, atestasi |
| `.github/workflows/docs-drift.yml` | L3 | Gerbang kode-vs-dokumen per PR |
| `.github/workflows/docs-stale.yml` | L3 | Pemindaian ketebasan terjadwal |
| `.github/workflows/docs-autodraft.yml` | opsional | Draf perbaikan via agent headless |
| `.markdownlint-cli2.jsonc` | mesin | Konfigurasi markdownlint |
| `docs-map.json` | mesin | Peta kode-ke-dokumen + registry berkas config harness |
| `scripts/docs-guard.php` | mesin | Pemeriksa dokumen |
| `scripts/docs-hook.php` | mesin | Dispatcher hook tiga agent |
| `scripts/docs-stale-issue.sh` | mesin | Pembuat issue ketebasan |

---

## 3. Aturan Pemeliharaan

- Setiap berkas `docs/` diawali blok YAML `scope` / `canonical-for` / `sources` / `last-verified`.
- Ubah `last-verified` saat isi berkas diselaraskan kembali dengan kode.
- Bila kode dan dokumen berselisih, **kode adalah sumber kebenaran**; selaraskan dokumen pada komit yang sama. Pengecualian: `docs/KAMUS_KOSAKATA.md` memutus untuk kosakata antarmuka.
- Tautan antar-dokumen wajib **relatif** — terhadap direktori berkas atau terhadap akar repo. Dilarang tautan absolut atau tautan berawalan `file://`.
- Rujuk bab lain lewat **nama bagian/tautan**, bukan nomor bab, agar tidak rapuh saat berkas dipecah.
