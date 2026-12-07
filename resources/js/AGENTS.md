# AGENTS.md — Frontend (React + TypeScript)

Panduan tambahan untuk berkas di `resources/js/`. Aturan root di `../../AGENTS.md` tetap berlaku; berkas terdekat ini menang bila berselisih.

## Kosakata (Kritikal)

- **Setiap teks yang dibaca pengguna** wajib mengikuti `../../docs/KAMUS_KOSAKATA.md`: label, judul `<Head>`/`<h1>`, tombol, placeholder, tooltip, toast, header CSV, `aria-label`, nilai parameter URL.
- Label status/turunan diambil dari konstanta, **jangan** menulis literal: `constants/statuses.ts`, `constants/roles.ts`.
- Nilai parameter URL dari `constants/params.ts`; tautan entitas dari `constants/entity-links.ts` (jangan menulis pola URL entitas langsung). Register `constants/index.ts`, peta rute `constants/routes.ts`.
- Angka bisnis: `tabular-nums` + `toLocaleString('id-ID')`. `font-mono` **hanya** untuk identifier mesin (UUID, token, kode petak).

## Struktur

| Path                                                                      | Isi                                                           |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `pages/`                                                                  | Halaman Inertia                                               |
| `components/`                                                             | Komponen (`ui/` Shadcn, `dashboard/`, `katalog/`, `landing/`) |
| `constants/`                                                              | Sumber kosakata kode (SSOT nilai)                             |
| `layouts/`                                                                | Layout (`app/`, `auth/`, `settings/`)                         |
| `hooks/`, `lib/` (`utils.ts`: `exportToCsv`, `cleanKecamatan`, pemformat) | Utilitas                                                      |

- Halaman dashboard bergaya panjang: `PascalCase` + akhiran `Page` di `pages/dashboard/`.
- Halaman taksonomi: `pages/{entitas}/index.tsx`.
- `components/ui/*`, `routes/`, `actions/`, `wayfinder/` **diabaikan ESLint** — jangan diubah manual.

## Gaya & Verifikasi

- Blank line sebelum & sesudah control statement; kurung kurawal wajib; `import type`; import terurut alfabetis per kategori. Lihat `../../docs/RULES.md` §3.
- Komponen fungsi React + Inertia (`useForm`, `usePage`); hindari `any` dan CSS inline.
- Perintah: `npm run lint:check && npm run format:check && npm run types:check`.
