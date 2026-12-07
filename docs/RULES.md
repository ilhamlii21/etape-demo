---
scope: rules
canonical-for: ["perintah lint/format/type/test/CI", "aturan gaya kode", "git/PR", "larangan sentuh", "aturan bahasa", "otomasi & penegakan dokumentasi"]
sources: ["package.json", "package-lock.json", "composer.json", "composer.lock", ".github/workflows/", "pint.json", "phpstan.neon", ".editorconfig", "scripts/docs-guard.php"]
last-verified: 2026-11-26
---

# Aturan Kerja & Perintah

> Berkas kanonik untuk perintah verifikasi, gaya kode, git/PR, larangan, dan otomasi dokumentasi. Bila perintah di sini berbeda dari `package.json`/`composer.json`, manifest yang benar — selaraskan berkas ini.

## 1. Bahasa

- **Bahasa komunikasi & output agent:** Bahasa Indonesia untuk semua penjelasan, pesan, balasan, dan luaran interaksi.
- **Bahasa kode & dokumentasi:** dokumentasi kode, komentar, pesan kesalahan (`error messages`), dan teks antarmuka wajib Bahasa Indonesia.
- **Kosakata antarmuka:** patuhi `KAMUS_KOSAKATA.md` (sumber tunggal kebenaran) sebelum menyentuh teks yang dibaca pengguna.

## 2. Perintah Verifikasi (Jalankan Sebelum Menutup Tugas)

Perintah verifikasi **wajib tunggal** sebelum menutup tugas atau mengajukan pull request:

```bash
composer run ci:check
```

Perintah `composer run ci:check` adalah standar emas verifikasi lengkap yang mencakup seluruh lapisan CI GitHub Actions: Vite build, ESLint, Prettier, TypeScript, Pint, PHPStan Level 8, docs-guard & drift, tes Pest, tes Vitest, serta audit keamanan Composer & npm. Bila perintah ini lolos, seluruh kebutuhan CI terjamin hijau dan perintah individual di bawah tidak lagi diperlukan secara terpisah saat menutup tugas.

### Rincian Pemeriksaan Satuan (Troubleshooting / Dev Cepat)

| Perintah | Kegunaan | Berkas Konfigurasi |
|---|---|---|
| `composer run ci:check` | **Standar Tunggal:** Seluruh lint + format + types + docs + build + test + audit | `composer.json`, `.github/workflows/ci.yml` |
| `npm run lint:check` | ESLint JS/TS/React | `eslint.config.js` |
| `npm run format:check` | Prettier (hanya `resources/`) | `.prettierrc` |
| `npm run types:check` | TypeScript (`tsc --noEmit`) | `tsconfig.json` |
| `composer run lint:check` | Laravel Pint (`pint --parallel --test`) | `pint.json` |
| `composer run types:check` | PHPStan **Level 8** | `phpstan.neon` |
| `composer run docs:check` | Seluruh CI docs: lint markdown, guard tautan/rujukan/keterbacaan, dan drift | `.markdownlint-cli2.jsonc`, `scripts/docs-guard.php` |

Perbaikan otomatis: `npm run lint`, `npm run format`, `composer run lint`.

> **Cakupan format:** Prettier hanya memeriksa `resources/`, jadi berkas di `docs/` **tidak** diformat dan tak akan pernah menggagalkan `npm run format:check`. Jaga kerapian berkas `docs/` secara manual.

### Perintah Lain

| Tugas | Perintah |
|---|---|
| Jalankan dev server | `composer run dev` |
| Jalankan semua tes | `php artisan test` |
| Tes tunggal | `php artisan test --filter=<NamaTest>` |
| Tes frontend (Vitest) | `npm run test` |
| Tes arsitektur | `composer run test:arch` |
| Mutasi (Infection) | `composer run test:mutation` |
| Build frontend | `npm run build` |
| Migrasi | `php artisan migrate` |
| Lint markdown dokumen | `composer run docs:lint` (atau `npm run lint:docs`) |
| Guard tautan & rujukan dokumen | `composer run docs:guard` |
| Drift dokumen (belum dikomit) | `composer run docs:drift` |
| Ketebasan dokumen (90 hari) | `composer run docs:stale` |

### Dependensi & Audit Keamanan

- `composer run ci:check` ditutup `composer audit` dan `npm run security:audit` (`npm audit --audit-level=high`). Keduanya wajib lolos sebelum PR.
- Kerentanan pada paket transitif ditambal lewat `overrides` di `package.json` (mis. `shell-quote`), bukan dengan menurunkan dependensi langsung: `npm audit fix` pernah menurunkan `concurrently` ke rilis dev yang membawa kerentanan lain. Setelah menambah override, jalankan `npm install` lalu `npm update <paket>` bila dependensi langsungnya ikut turun.
- Saat ini `shell-quote` dipaksa `^1.12.0` karena `concurrently` masih memakai rilis yang rentan; cabut override itu setelah `concurrently` merilis versi yang aman.
- Paket `vite` diperbarui ke `^8.3.5` untuk menutup kerentanan keamanan modul `launch-editor` (GHSA-698v-4r3x-3vcv).
- Plugin linter `eslint-plugin-import` digantikan oleh `eslint-plugin-import-x` guna mendukung ESLint v10+, dan override `eslint-plugin-react.eslint` disematkan demi mencegah benturan resolusi peer dependency.
- Paket `typescript` ditahan pada `^6.0.3` (belum dinaikkan ke v7+) karena `typescript-eslint` v8 memiliki batasan *peer dependency* `typescript@">=4.8.4 <6.1.0"`. Pembaruan *semver-major* untuk `typescript` diabaikan pada `.github/dependabot.yml` sampai `typescript-eslint` mendukung rilis baru tersebut.
- Pembaruan berkala Dependabot pada dependensi npm mencakup `@types/node` (`^26.6.6`), `typescript-eslint` (`^8.73.0`), `lucide-react` (`^1.75.0`), serta pustaka opsional `@rollup/rollup-*` (`4.68.7`).
- `minimatch` transitif di bawah `eslint-plugin-import-x` dinaikkan dari `10.2.6` ke `11.0.9` lewat `npm audit fix` untuk menutup GHSA-g3hv-75wg-m249. Rentang `^11.0.1` sudah diizinkan plugin, jadi tidak perlu `overrides`.
- Tujuh advisory Symfony (CVE-2026-133743, CVE-2026-133746, CVE-2026-133751, CVE-2026-133752, CVE-2026-133754, CVE-2026-133755, CVE-2026-133761) ditutup dengan menaikkan `symfony/http-foundation`, `symfony/http-kernel`, `symfony/mailer`, `symfony/mime`, `symfony/routing`, `symfony/serializer`, dan `symfony/var-dumper` ke `v8.1.12` di `composer.lock`.
- Setiap perubahan `package.json` atau `package-lock.json` memperbarui bagian ini dan `last-verified`.

## 3. Gaya Kode

### Editor (`.editorconfig`)

- Encoding UTF-8; line ending LF (`\n`); indent **4 spasi** (kecuali YAML 2 spasi; `{compose,docker-compose}.yml` 4 spasi).
- Selalu ada newline akhir berkas; trailing whitespace dihapus otomatis (kecuali Markdown, yang boleh untuk line break).

### JavaScript / TypeScript / React (ESLint v9 Flat Config + Prettier)

- **Baris kosong wajib** sebelum & sesudah control statement (`if`, `return`, `for`, `while`, `do`, `switch`, `try`, `throw`). Rule: `@stylistic/padding-line-between-statements`.
- **Kurung kurawal wajib** pada semua control statement (`curly: ['error', 'all']`). `if (x) return;` satu baris **dilarang**.
- **Type import:** tipe harus diimpor dengan `import type { ... } from '...'`.
- **Urutan import** alfabetis per kategori: `builtin` → `external` → `internal` (`@/*`) → `parent` → `sibling` → `index`.
- **Brace style:** 1TBS, `allowSingleLine: false`.
- **Prettier:** tab 4 spasi, semicolon selalu, kutip tunggal `'`, print width **80**. `prettier-plugin-tailwindcss` mengurutkan kelas Tailwind (termasuk di `clsx(...)`, `cn(...)`, `cva(...)`).
- **Diabaikan ESLint:** `vendor/`, `node_modules/`, `public/`, `bootstrap/ssr/`, `tailwind.config.js`, `vite.config.ts`, `resources/js/{actions,routes,wayfinder}/**`, `resources/js/components/ui/*` (Shadcn).

### PHP (Laravel Pint + PHPStan Level 8)

- Preset: `"preset": "laravel"` (`pint.json`).
- **Import `use` wajib alfabetis.**
- **PSR-12:** indent 4 spasi, type hint eksplisit pada parameter & return type, array pendek `[]`.
- Method `camelCase`, class `PascalCase`.
- **PHPStan Level 8**: analisis `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/` (dengan `larastan/larastan` & `nesbot/carbon`). Relasi Eloquent harus bertipe benar; PHPDoc harus cocok dengan runtime; array didokumentasikan (mis. `array<string, mixed>`).

### Konvensi Penamaan

| Lapisan | Konvensi |
|---|---|
| Kolom DB, relasi, berkas migrasi | `snake_case` |
| Variabel/fungsi/props TS, properti model PHP | `camelCase` |
| Komponen React, Page, Class PHP, Model | `PascalCase` |
| Konstanta & enum | `SCREAMING_SNAKE_CASE` |

### Tipografi & Font Stack

- **Plus Jakarta Sans (`font-sans`)**: rupa huruf baku default antarmuka.
- **`tabular-nums`**: wajib pada angka bisnis (KPI, stok/panen Kg/Ton, luas m², harga, H-X, persentase, pagination, tanggal).
- **JetBrains Mono (`font-mono`)**: khusus identifier teknis/mesin (kode petak `L-AJI-001`, `KEC-04`, UUID, token, hash, JSON mentah). Dilarang untuk metrik bisnis.

### Pola Disukai

- Komponen fungsi React dengan Inertia (`useForm`, `usePage`).
- Pola UI Shadcn di `resources/js/components/ui/`.
- Eloquent dengan relasi eksplisit + perlindungan mass-assignment.

### Hindari

- TypeScript tanpa tipe (`any`), tipe kembalian PHP yang hilang, gaya CSS inline.

## 4. Pengujian

- **Framework:** Pest PHP (`pestphp/pest`) & PHPUnit; frontend Vitest.
- **Lokasi:** `tests/Feature/` dan `tests/Unit/`.
- **Wajib punya tes:** action controller, logika servis kustom, alur autentikasi, alur kerja perubahan data.
- Jalankan seluruh tes sebelum commit: `composer run ci:check`.

## 5. Git / PR

- **Nama branch:** `feature/*`, `fix/*`, `chore/*`, `docs/*`.
- **Commit:** rajin komit tiap perubahan kecil. Conventional Commits — prefix bahasa Inggris (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), isi pesan Bahasa Indonesia deskriptif (contoh: `feat: tambah validasi kapasitas lahan`).
- **Sebelum PR:** jalankan `composer run ci:check`.
- **Deskripsi PR:** ringkasan perubahan, dampak arsitektur, langkah verifikasi (lihat `.github/PULL_REQUEST_TEMPLATE.md`).

## 6. Larangan Disentuh

Jangan ubah isi folder berikut:

- `vendor/`
- `node_modules/`
- `public/build/`
- `bootstrap/cache/`
- `storage/inertia-devtools/`

## 7. Otomasi & Penegakan Dokumentasi

Satu implementasi melayani tiga agent. `scripts/docs-guard.php` yang memeriksa; `scripts/docs-hook.php` yang menerjemahkan hasilnya ke kontrak tiap agent.

### 7.1 Mode `scripts/docs-guard.php`

| Mode | Fungsi |
|---|---|
| `--check-links` | Tautan markdown **dan** rujukan gaya backtick (konvensi repo ini) |
| `--check-refs` | `docs/INDEX.md` bagian 2 versus berkas di disk (ghost & orphan) |
| `--check-readability` | Frontmatter wajib, satu H1, batas baris, frontmatter rule Antigravity |
| `--check-harness` | Berkas config tiap harness ada, JSON-nya valid, dan merujuk `scripts/docs-hook.php` |
| `--drift --staged` | Kode berubah tanpa dokumen, untuk isi index git |
| `--drift --pending` | Sama, untuk berkas belum ter-stage (dipakai hook agen); berkas untracked ikut untuk rule ber-`untracked: true` |
| `--drift --base=<ref>` | Sama, untuk rentang PR (dipakai CI) |
| `--stale --max-age=<hari>` | Dokumen yang `sources`-nya berubah setelah `last-verified` |
| `--check-attestation` | Blok `[Docs Consulted:]` / `[Docs Updated:]` di badan PR atau commit — **advisory**, lihat catatan di bawah |
| `--prompt` | Instruksi draf untuk agent |

Pelengkap: `--json`, `--quiet`, `--count`, `--summary`. Peta kode-ke-dokumen ada di `docs-map.json`.

**Registry harness.** Daftar berkas config harness yang wajib terpasang ada di `docs-map.json` kunci `harness`; mode `--check-harness` memeriksa berkasnya, validitas JSON-nya (untuk berkas `.json`), dan rujukannya ke dispatcher. Menambah harness baru cukup menambah satu entri di sana, lalu hook-nya otomatis ikut diperiksa di pre-commit dan CI. Berkas yang terdaftar adalah berkas yang benar-benar memuat rujukan dispatcher â€” untuk OpenCode itu plugin `.opencode/plugins/docs-enforcer.ts`, bukan `opencode.json` yang hanya memuat pinning konteks L1.

**Berkas untracked pada `--pending`.** Berkas baru tidak pernah muncul di `git diff HEAD`, sehingga model, controller, atau berkas topologi docs yang masih untracked dulu lolos dari gerbang lokal. Rule yang menandai dirinya `"untracked": true` di `docs-map.json` (`api-handlers`, `domain-model`, `docs-topology`) kini ikut memeriksa berkas untracked; `kosakata` dan `tooling` sengaja tidak, karena menambah komponen yang memakai kosakata yang sudah ada tidak mengubah fakta terdokumentasi dan gerbang yang menolak setiap berkas baru akan dimatikan orang. Pelepasan sadar tetap berlaku lewat `DOCS_STRICT_OVERRIDE`.

**Base wajib resolve.** Bila `--base=<ref>` menunjuk revisi yang tidak ada, guard keluar dengan kode **2** dan pesan yang menyebut ref-nya, bukan melaporkan "bersih". Sebelumnya kegagalan `git diff` jatuh ke daftar perubahan kosong, sehingga gerbang drift justru hijau saat tidak bisa memeriksa apa pun — kebalikan dari yang diinginkan sebuah gerbang. Ini juga menandakan riwayat cabang belum terambil lengkap (`fetch-depth: 0`).

**Atestasi bersifat advisory.** Mode `--check-attestation` memeriksa teks bebas di badan PR, yang bisa ditulis tanpa benar-benar membaca dokumen. Karena itu langkah CI-nya memakai `continue-on-error: true`: hasilnya tampil di log sebagai sinyal, tetapi tidak memblokir merge. Penegakan yang sebenarnya ada di `--drift` (kode wajib didampingi dokumen) dan hook L2. Gerbang keras yang bisa dipuaskan dengan satu baris teks hanya melatih orang menulis baris itu.

### 7.2 Lapis penegakan

| Lapis | Mekanisme | Sifat |
|---|---|---|
| L1 instruksi | `AGENTS.md` bagian 0, `.agents/rules/*`, `.claude/rules/*`, `opencode.json` | Selalu di konteks; bisa dilanggar |
| L2 hook | `.agents/hooks.json`, `.claude/settings.json`, `.codex/hooks.json`, `.opencode/plugins/docs-enforcer.ts` | Deterministik: menolak aksi tulis saat drift |
| L3 commit & CI | `.githooks/pre-commit`, `docs-verify.yml`, `docs-drift.yml` | Tidak bisa dibypass dari dalam sesi |

Aktifkan hook git sekali per klon:

```
git config core.hooksPath .githooks
```

### 7.2.1 Kontrak per harness

Satu dispatcher (`scripts/docs-hook.php`) melayani empat harness; bentuk keluaran disesuaikan dari `--agent=<nama>` yang dipanggil tiap config.

| Harness | Berkas config | Kontrak keluaran |
|---|---|---|
| Antigravity | `.agents/hooks.json` | `injectSteps` (preflight), `decision` (gate/stop) |
| Claude Code | `.claude/settings.json` | `hookSpecificOutput` + `permissionDecision`; Stop memakai `decision: block` |
| Codex | `.codex/hooks.json` | Sama dengan Claude Code |
| OpenCode | `.opencode/plugins/docs-enforcer.ts` | Teks di stdout; plugin melempar galat saat exit code 2 |

Claude Code dan Codex memakai kontrak keluaran yang sama, dan payload keduanya saling tumpang tindih, sehingga deteksi otomatis tidak dapat membedakan keduanya secara andal. Karena itu **setiap config memanggil dengan `--agent=` eksplisit**; deteksi otomatis hanya jaring pengaman untuk pemanggilan manual. Perbedaan di antara keduanya pun hanya nama berkas state nag di direktori sementara, bukan keputusan gate.

Codex mensyaratkan hook non-managed ditinjau dan dipercaya lewat `/hooks` sebelum berjalan; hook yang belum dipercaya dilewati tanpa pesan galat. Setelah mengubah `.codex/hooks.json`, buka `/hooks` dan setujui ulang.

Pemanggilan subagen ikut digerbang: Antigravity lewat matcher `invoke_subagent`, Claude Code lewat `Agent`, Codex lewat `SubagentStart`, dan OpenCode lewat tool `task`.

Plugin OpenCode mencari biner PHP secara berurutan: `DOCS_PHP_BIN`, lalu `php` dari PATH, lalu `C:\xampp\php\php.exe`. Tanpa fallback ini, mesin yang PHP-nya hanya terpasang lewat XAMPP atau Laragon membuat hook gagal spawn dan gerbangnya diam-diam tidak pernah menyala.

### 7.3 Pelepasan drift

Drift yang sah dapat dilepas lewat label `docs-exempt` pada PR atau trailer `Docs-Exempt: <alasan>`. Pelepasan selalu dilaporkan, jadi tercatat. Rinciannya di `AGENTS.md` bagian 0.

### 7.4 Berkas workflow

| Berkas | Fungsi |
|---|---|
| `.github/workflows/ci.yml` | Pipeline CI utama: build, lint, format, type check, docs check, test, audit keamanan |
| `.github/workflows/docs-verify.yml` | Lint markdown, tautan/rujukan lokal; atestasi bersifat advisory |
| `.github/workflows/docs-drift.yml` | Gerbang kode-vs-dokumen per PR |
| `.github/workflows/docs-stale.yml` | Pemindaian ketebasan terjadwal + tautan luar |
| `.github/workflows/docs-autodraft.yml` | Opsional: draf perbaikan via agent headless |
| `.github/workflows/issue-role-ping.yml` | Notifikasi Discord saat issue GitHub diberi label `frontend` atau `backend` |

Konfigurasi markdownlint ada di `.markdownlint-cli2.jsonc`.

Kedua workflow memakai action yang di-pin ke SHA commit, bukan tag bergerak: `markdownlint-cli2-action` di `docs-verify.yml` dan `upload-artifact` di `docs-drift.yml`. `docs-verify.yml` memicu juga pada `.agents/**`, `.claude/**`, `.codex/**`, dan `.opencode/**`; `docs-drift.yml` turut memantau keempat folder itu karena berkas hook adalah bagian dari topologi yang dipetakan `docs-map.json`.

Workflow `.github/workflows/issue-role-ping.yml` mendengarkan event pelabelan issue (`issues: [labeled]`) dan mengirim notifikasi embed ke webhook Discord (`DISCORD_ISSUE_WEBHOOK_URL`) dengan me-mention role Discord Frontend atau Backend sesuai label yang disematkan.

### 7.5 Batas cakupan (apa yang TIDAK ditangkap)

Bagian ini disebut apa adanya agar tidak ada yang mengira penegakannya lebih luas dari kenyataan:

| Jalur | Cakupan |
|---|---|
| Tautan luar (http/https) | Hanya terjadwal di `docs-stale.yml`, tidak memblokir PR. Pemeriksaan jaringan rapuh; gerbang PR yang flaky akan dimatikan orang. |
| `git commit --no-verify` | Melewati L3 pre-commit. Terdeteksi hanya bila CI dijalankan. |
| Hook L2 di mesin lokal | Dapat dinonaktifkan lewat settings user. L2 bukan batas keamanan; ia penghemat waktu. |
| Berkas baru (untracked) | Ikut gerbang L2 `--pending` hanya untuk rule ber-`untracked: true` (`api-handlers`, `domain-model`, `docs-topology`). Sisanya dijaga di `--staged` saat commit dan `--base` di CI. |
| Atestasi `[Docs Consulted:]` | Teks bebas di badan PR, bisa ditulis tanpa benar-benar membaca. Karena itu dilunakkan (`continue-on-error`); ia sinyal, bukan gerbang. Penegakan sebenarnya ada di `--drift` dan hook L2. |
| Subagen Antigravity | `invoke_subagent` sudah dipetakan ke gerbang, tetapi ia hanya menahan pemanggilan subagen, bukan setiap tulisan yang dilakukan subagen di dalam sesinya. Kedalaman itu tidak terjangkau L2; CI tetap menegakkan di ujung. |
| Branch protection | Di luar repositori. Tanpa *required status checks* pada `docs-verify` dan `docs-drift`, semua gerbang di atas hanya saran. |
