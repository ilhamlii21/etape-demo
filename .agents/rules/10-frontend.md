---
trigger: glob
globs: "resources/js/**/*.ts, resources/js/**/*.tsx"
description: "Aturan berkas frontend React/TypeScript: kosakata antarmuka dan konstanta bersama."
---

# Berkas Frontend

- Teks yang dibaca pengguna wajib mengikuti `docs/KAMUS_KOSAKATA.md` — label, judul halaman,
  tombol, placeholder, tooltip, `aria-label`, toast, pesan validasi, header CSV, parameter URL.
- Label status, peran, tipe, dan pola panen diambil dari `resources/js/constants/statuses.ts`
  dan `resources/js/constants/roles.ts`; jangan menulis literal.
- Nilai parameter URL dari `resources/js/constants/params.ts`; tautan entitas dari
  `resources/js/constants/entity-links.ts`; dilarang menulis pola URL entitas langsung.
- Angka bisnis memakai `tabular-nums` dan `toLocaleString('id-ID')`. `font-mono` hanya untuk
  identifier mesin.
- Dilarang teks HURUF KAPITAL MENYELURUH di antarmuka.

Mengubah berkas `constants/*` atau teks antarmuka mewajibkan pembaruan
`docs/KAMUS_KOSAKATA.md` pada siklus yang sama.
