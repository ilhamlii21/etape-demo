---
trigger: always_on
description: "Perintah verifikasi wajib sebelum menutup tugas: lint, format, pemeriksaan tipe, dan tes."
---

# Format & Lint

Perintah verifikasi wajib tunggal sebelum menutup tugas:

```
composer run ci:check
```

Perintah `composer run ci:check` sudah mencakup seluruh kebutuhan verifikasi CI (lint ESLint/Pint, format Prettier, tipe TypeScript/PHPStan Level 8, docs-check/drift, build Vite, tes Pest/Vitest, dan audit keamanan). Perintah individual tidak lagi diperlukan secara terpisah saat menutup tugas.

Perbaikan otomatis bila ada isu gaya kode: `npm run lint`, `npm run format`, `composer run lint`.

Rincian perintah, aturan gaya kode, konvensi penamaan, dan git/PR ada di `docs/RULES.md`.
