---
paths:
    - "resources/js/**/*.{ts,tsx}"
---

# Berkas Frontend (React + TypeScript)

Baca `docs/KAMUS_KOSAKATA.md` sebelum menulis **string apa pun yang dibaca pengguna** — label,
judul `<Head>`/`<h1>`, tombol, placeholder, tooltip, `aria-label`, pesan toast, pesan validasi,
header CSV, dan nilai parameter URL. Kamus yang memutus; kode yang menyesuaikan.

- Label status, peran, tipe, pola panen, dan metode perbanyakan diambil dari konstanta —
  jangan menulis literal: `resources/js/constants/statuses.ts`, `resources/js/constants/roles.ts`.
- Nilai parameter URL berasal dari `resources/js/constants/params.ts`.
- Tautan entitas berasal dari registri `resources/js/constants/entity-links.ts`; dilarang
  menulis pola URL entitas langsung di komponen.
- Angka bisnis memakai `tabular-nums` dan `toLocaleString('id-ID')`. `font-mono` hanya untuk
  identifier mesin (UUID, token, kode petak).
- Dilarang teks HURUF KAPITAL MENYELURUH di antarmuka.

## Dampak dokumen

Mengubah `resources/js/constants/*` atau teks antarmuka apa pun mewajibkan pembaruan
`docs/KAMUS_KOSAKATA.md` pada siklus yang sama. Hook akan menolak aksi bila belum.

## Gaya

Baris kosong sebelum dan sesudah control statement; kurung kurawal wajib; `import type` untuk
tipe; import terurut alfabetis per kategori. Rincian: `docs/RULES.md` bagian 3.
