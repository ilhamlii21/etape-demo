---
scope: desain-publik
canonical-for: ["UI halaman publik, beranda, katalog, 404", "komposisi editorial & visual publik"]
sources: ["docs/DESIGN.md", "docs/KAMUS_KOSAKATA.md", "docs/api/routes-public.md", "resources/js/pages/welcome.tsx", "resources/js/pages/katalog/", "resources/js/components/landing/"]
last-verified: 2026-11-26
---

# Spesifikasi Desain Halaman Publik: Botanical Editorial & Civic AgTech Showcase

> **Cakupan:** Dokumen ini adalah sumber kanonik untuk seluruh permukaan publik tanpa autentikasi: Beranda (`/` via `resources/js/pages/welcome.tsx`), Katalog (`GET /katalog` via `resources/js/pages/katalog/index.tsx`), Detail Produk (`GET /katalog/{produkKatalog}` via `resources/js/pages/katalog/show.tsx`), kerangka `PublicLayout`, komponen `resources/js/components/landing/` dan `resources/js/components/katalog/`, serta `resources/js/pages/error-404.tsx`.
> **Kanonik fondasi bersama** (token tema `:root`/`.dark`, aksesibilitas `:focus-visible`, ergonomi form/sentuh `>= 16px`, performa SVG/CSS): `DESIGN.md`.
> **Kanonik kosakata & rute publik:** `KAMUS_KOSAKATA.md` dan `api/routes-public.md`.

---

## 1. Manifesto & Identitas Visual (*Botanical Editorial & Civic AgTech Showcase*)

Dashboard internal menuntut kepadatan meja kerja (*pro-grade workbench*), sedangkan halaman publik berfungsi sebagai **etalase resmi agrikultur Kabupaten Banyumas** bagi masyarakat luas dan calon mitra pasar. Karena itu, antarmuka publik wajib memadukan **kewibawaan data pemerintah daerah** dengan **kehangatan editorial botani**:

- **Tenang namun Mengundang:** Ruang napas visual lebih lapang dibanding dashboard agar fotografi hasil bumi, angka capaian daerah, dan daftar produk dapat dinikmati tanpa terasa sesak.
- **Membumi pada Subjek Nyata:** Setiap tata letak dan warna bertumpu pada konteks pertanian Banyumas (palet hijau botani `#0f6a28` / `#16a34a`, kanvas `#f6fbf1` di mode terang, obsidian `#09090b` di mode gelap, dan aksen `--maroon` terukur).
- **Kejujuran Informasi Publik:** Etalase hanya memajang ketersediaan produk tanpa transaksi jual-beli, tanpa mengekspos `harga` internal (`makeHidden('harga')`), dan tanpa membuka identitas pribadi Petani Mitra (`CONTEXT.md` §1).

---

## 2. Arsitektur Makro, *Hero-First*, & Variasi Komposisi

Halaman publik dilarang terlihat seperti templat SaaS generik. Struktur makro wajib mengikuti pola berikut:

### A. Prinsip *Hero-First* & Tujuan Pengunjung (*Job-to-be-Done*)

- Rancang dan sempurnakan bagian atas layar (*above-the-fold*) lebih dulu sebagai jangkar identitas sebelum merangkai seksi di bawahnya.
- Setiap elemen di atas lipatan wajib melayani tujuan nyata pengunjung: menjelajahi `Katalog`, membaca metrik capaian daerah (`total_petani`, `total_panen_raya`), atau memeriksa referensi harga pasar melalui tautan keluar `/sigaokmas`.

### B. Variasi Makrostruktur (Anti-Template)

- **Dilarang deretan seksi dengan pola 3 kartu seragam berturut-turut.** Variasikan ritme tata letak antar-seksi agar mata tidak jenuh:
  - **Hero Beranda:** *Editorial Split* asimetris (narasi & CTA di kiri, bingkai visual hasil bumi/pemetaan lahan di kanan pada desktop) — bukan teks rata tengah di atas latar foto gelap yang penuh efek klise.
  - **Metrik Daerah (`StatsDashboard`):** Dua kartu ringkas berangka besar `tabular-nums` tanpa pembungkus berlebih.
  - **Akses Cepat (`QuickAccessGrid`):** Pita navigasi horizontal padat 2/3/6 kolom untuk loncatan langsung ke layanan inti.
  - **Warta & Produk (`NewsAndProducts`):** Seksi warta memakai komposisi *Featured 8 kolom + Sidebar daftar berita 4 kolom*, lalu berganti ke kisi produk 4 kolom yang diakhiri tautan menuju `/katalog`.
- **CTA Utama Tunggal per Blok:** Setiap blok Hero atau panggilan aksi cukup menonjolkan **satu CTA primer** (`Buka Katalog Produk`) dan paling banyak satu tautan sekunder netral (`Statistik Daerah`).

### C. Ruang Napas & Peluruhan Responsif (*Macro-Whitespace & Mobile Collapse*)

- **Skala Jarak Publik:** Seksi utama memakai ritme vertikal lega (`space-y-8` s.d. `space-y-12` dan `pb-12` s.d. `pb-16`) dalam wadah maksimal `max-w-7xl mx-auto`, bukan padding rapat dashboard.
- **Peluruhan Wajib (< 768px):** Seluruh komposisi *Editorial Split*, asimetris, atau multi-kolom di atas `md:` wajib luruh tegas menjadi 1 kolom penuh (`grid-cols-1`, reset seluruh `col-span-*`) di bawah `768px`.
- **Anti-Overflow & Track Aman:** Pasang `overflow-x: clip` pada `html`/`body` (bukan `100vw`); grid yang memuat gambar wajib memakai `minmax(0, 1fr)`; penampang berlayar penuh wajib memakai `min-h-[100dvh]` (dilarang `h-screen`).

---

## 3. Tipografi Pameran, Ritme Editorial, & Kejujuran Konten

### A. Hierarki Tipografi Publik (`Plus Jakarta Sans`)

- Gunakan rupa huruf tunggal `Plus Jakarta Sans` (`font-sans`) dengan variasi bobot dan skala kontras dari `resources/css/app.css`:
  - **Judul Hero / Pameran:** Gunakan `.text-headline-lg` (`40px`, responsif via `clamp()` atau breakpoint `text-2xl sm:text-3xl lg:text-4xl`) dengan `tracking-tight` dan `text-wrap: balance`.
  - **Judul Seksi & Detail Produk:** Gunakan `.text-headline-md` (`24px`) atau `text-base sm:text-lg` dengan bobot `font-semibold`/`font-bold` dan `min-width: 0; overflow-wrap: break-word`.
  - **Paragraf Pengantar:** Batasi lebar bacaan `max-w-[65ch]` (atau `max-w-lg`) dengan `leading-relaxed` dan `text-wrap: pretty` agar tidak menyisakan kata yatim (*orphan word*) di baris akhir.
  - **Angka Metrik & Stok:** Wajib memakai `tabular-nums` + `toLocaleString('id-ID')`; `font-mono` hanya untuk identifier mesin (`RULES.md` §3).

### B. Aturan Keras "The Floor" & Kejujuran Konten Sipil

1. **Dilarang Eyebrow / Label ALL-CAPS:** Label pengantar di atas judul tidak boleh memakai huruf kapital menyeluruh maupun spasi huruf yang diregangkan. Gunakan *Title Case* di dalam pil halus atau teks aksen bermakna (misal `Portal Ekosistem Agrikultur`, bukan `PORTAL EKOSISTEM AGRIKULTUR`).
2. **Dilarang Italic Sisipan di Judul:** Jangan menyisipkan satu kata miring (*italic*) di tengah judul roman untuk efek puitis.
3. **Kejujuran Data Sipil (*Honest Content*):** Dilarang keras membuat statistik palsu, testimoni fiktif, deretan logo mitra rekayasa, jebakan formulir berlangganan palsu di footer, atau kata klise pemasaran generik. Angka publik wajib bersumber dari agregasi nyata backend.
4. **Kepatuhan Kosakata Tunggal:** Istilah **Komoditas** dilarang total — wajib gunakan **Jenis Produk**, **Petani Mitra**, **Chapter Pasar**, dan **Kecamatan** sesuai `KAMUS_KOSAKATA.md`. Dilarang subtitle dekoratif tanpa nilai informasi (*yapping*).

---

## 4. Materialitas, Bingkai Fotografi, & Geometri Konsentris

### A. Bingkai Ganda (*Double-Bezel*) & Radius Konsentris

- Untuk visual sorotan utama (foto udara lahan di Hero atau media detail produk), terapkan **Concentric Border Radius** (`R_luar = R_dalam + padding`):
  - Contoh: pembungkus kartu `rounded-2xl` (`16px`) dengan padding `p-2` (`8px`) membungkus gambar `rounded-lg`/`rounded-xl` (`8px`–`12px`) agar jarak tepi bingkai seragam di keempat sudut.
  - Bingkai ganda opsional memakai cangkang luar tipis (`border border-border/80 bg-card`) dan inti gambar di dalam untuk menciptakan kesan fisik rapi tanpa bayangan hitam berat.
- **Elevasi Sesuai Tema (`DESIGN.md` Bab 7.D):** Kartu produk di mode terang bertumpu pada `--shadow-botanical-sm` / `--shadow-botanical`, sedangkan di mode gelap mengandalkan border 1px semi-transparan (`border-border/80`).

### B. Token Overlay Foto & Performa Media

- **Wajib Token `--overlay`:** Seluruh badge status stok (`PilStatusStok`), label kategori, dan gradien scrim di atas foto produk/berita **wajib** memakai token `--overlay`, `--overlay-foreground`, dan `--overlay-border` (`resources/css/app.css`), bukan `bg-black/*` atau `text-white` langsung agar konsisten di mode terang dan OLED mode gelap.
- **Prioritas Pemuatan Gambar:**
  - Gambar Hero di atas lipatan (*above-the-fold*) dimuat langsung tanpa `loading="lazy"` (`decoding="async"`) demi menjaga skor LCP.
  - Gambar di bawah lipatan dan kartu katalog wajib memakai `loading="lazy"` dan `decoding="async"` serta menyediakan fallback netral terkalibrasi (`GambarProduk`) bila foto belum tersedia.

---

## 5. Koreografi Gerakan Publik & Ergonomi Katalog

### A. Gerakan Publik yang Halus & Terkendali

- **Staggered Entrance Ringan:** Daftar kartu unggulan dan item warta dapat memakai jeda masuk berurutan singkat (`30–80ms` per item, durasi `200–300ms` dengan `--ease-out-quart`) hanya pada `transform` (`translateY(8px)` atau `scale(0.95)`) dan `opacity` — **dilarang** `scale(0)`, **dilarang** menghalangi klik, **dilarang** *casino roll* angka statistik, dan **wajib** tunduk pada `@media (prefers-reduced-motion: reduce)`.
- **Kinetic CTA & Hover Gate:** Tombol CTA utama menggunakan feedback tekan `active:scale-[0.97]` (`100–160ms`) dan pergeseran halus ikon penunjuk arah (`group-hover:translate-x-0.5`, dengan koreksi optik `1–2px` agar sejajar secara visual). Seluruh efek `:hover` transformasi (seperti zoom mikro gambar atau angkat kartu tautan) **wajib** dibungkus `@media (hover: hover) and (pointer: fine)` agar perangkat sentuh tidak mengalami *sticky hover*.
- **Dilarang `transition: all`:** Sebutkan properti eksplisit (`transition-transform`, `transition-colors`, `transition-opacity`).

### B. Standar Khusus `/katalog` & `/katalog/{produkKatalog}`

- **Desktop (>= 1024px):** Tata letak 2 kolom dengan *sticky filter sidebar* (`KatalogSidebar`), sub-toolbar ringkas jumlah data + sakelar Kisi/Daftar (`ViewModeToggle`), dan baris keping saring aktif (`ChipAktif`) yang dapat dilepas satuan maupun serentak (`Batal Saring`).
- **Mobile (< 1024px):** Sembunyikan kartu ringkasan atas di `< sm` agar pengunjung langsung melihat produk; sediakan kolom cari instan di atas dan **Floating Action Button** (`Saring & Urutkan`) di *thumb-zone* kanan bawah (`safe-bottom`) yang membuka *bottom sheet* (`KatalogFilterSheet`).
- **Sinkronisasi URL, Riwayat Browser, & Privasi Tautan:** Semua saringan, urutan (`sort`), pencarian (`search`), tampilan (`view`), dan halaman (`page`) tersinkronisasi ke URL (`useDashboardParams`) sehingga tombol *Back/Forward* peramban bekerja utuh dan menampilkan keadaan memuat via `aria-busy`. Halaman publik **dilarang** menautkan entitas ke rute `/dashboard/*` (`KAMUS_KOSAKATA.md` Bab 16).
- **Rincian Produk (`/katalog/{id}`):** Menyediakan breadcrumb bersih, metrik utama (*Stok*, *Panen Terdekat* dari siklus tanam aktif atau *Metode Perbanyakan* untuk bibit pohon), tombol bagikan native (`navigator.share` dengan fallback salin tautan), tautan keluar `/sigaokmas`, daftar rincian (`dl`), seksi *Produk Sama dari Daerah Lain* (pola `KartuProduk`), dan *Jenis Produk Lain* terkait tanpa menampilkan harga internal.

### C. Halaman `error-404` & `auth/*`

- **`auth/*`:** Mengikuti standar keringkasan form & fokus `DESIGN.md` Bab 4.E (input mobile `>= 16px`, `:focus-visible`, anti-blokir *paste*, loading button stabil tanpa teks `Loading...`).
- **`error-404`:** Diperbolehkan memakai komposisi visual panggung tunggal yang berkarakter agrotek, namun tetap wajib berbahasa Indonesia baku (`KAMUS_KOSAKATA.md`) serta menyediakan tombol kembali kontekstual ke `/` atau `/dashboard`.

---

## 6. Protokol Audit & Steering Verbs Halaman Publik

Gunakan kosakata audit berikut saat meninjau atau merombak halaman publik tanpa melenceng dari sistem token proyek:

| Verb | Fokus Pemeriksaan pada Halaman Publik |
|---|---|
| **`audit`** | Periksa `:focus-visible`, landmark semantik tunggal `<h1>`, kontras `--overlay` di atas foto, LCP gambar Hero, `aria-busy`, sinkronisasi parameter URL, dan kepatuhan privasi (tanpa harga & tanpa identitas petani). |
| **`critique`** | Evaluasi kejelasan *Hero-First*, keberagaman ritme antar-seksi (anti-kartu kembar beruntun), dan bobot visual antara fotografi dengan teks. |
| **`bolder`** | Perkuat karakter blok yang terlalu datar lewat komposisi *Editorial Split*, skala tipografi `.text-headline-lg`, dan bingkai konsentris tanpa menambah warna norak. |
| **`distill`** | Pangkas subtitle klise, label berlebih, atau garis kotak ganda di kartu katalog agar tetap mudah dipindai sekilas. |
| **`polish`** | Selaraskan *concentric border radius*, `text-wrap: balance/pretty`, *optical alignment* ikon, dan hapus `transition: all`. |
| **`harden`** | Uji ketahanan terhadap nama Jenis Produk/Kecamatan panjang (`truncate`, `min-w-0`), ketiadaan foto (`GambarProduk`), hasil filter kosong (`KatalogEmpty`), dan lebar layar `320px`. |

> **Catatan Audit Awal Kode Eksisting (Sasaran Penyelarasan Berikutnya):** Peninjauan awal menemukan `hero-section.tsx` masih memakai eyebrow ALL-CAPS (`PORTAL EKOSISTEM AGRIKULTUR`), `news-and-products.tsx` masih memakai scrim `from-black/85` dan `text-white` alih-alih token `--overlay`, serta `error-404.tsx` masih memakai judul Inggris `Page Not Found`.

---

## 7. Instruksi Cepat / One-Line Directive Halaman Publik

> *"Operasikan mode **Botanical Editorial & Civic AgTech Showcase** (`DESIGN_PUBLIC.md`): prioritaskan struktur Hero-First asimetris dan variasi ritme antar-seksi tanpa deretan 3 kartu identik beruntun; tegakkan kejujuran data sipil (tanpa angka fiktif, tanpa harga internal, tanpa identitas petani, dan 100% kosakata `KAMUS_KOSAKATA.md`); terapkan skala tipografi `Plus Jakarta Sans` dengan `text-wrap: balance/pretty`, tanpa eyebrow ALL-CAPS, dan `tabular-nums`; bingkai fotografi memakai radius konsentris serta wajib token `--overlay` untuk scrim/badge di atas foto; jaga peluruhan 1 kolom di `< 768px`, `overflow-x: clip`, `min-h-[100dvh]`, hover gate `@media (hover: hover) and (pointer: fine)`, serta koreografi masuk ringan GPU-only yang menghormati `prefers-reduced-motion`."*
