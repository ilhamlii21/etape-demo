---
scope: desain
canonical-for: ["UI dashboard, tema, densitas, animasi, responsif, PWA", "landasan teori ergonomi & micro-craft"]
sources: ["docs/KAMUS_KOSAKATA.md", "resources/js/components/", "resources/css/app.css"]
last-verified: 2026-11-17
---

# Design Specification & AI Agent Protocol: High-Velocity Ergonomic & Flow-Driven Utilitarian UI

> **Cakupan:** Dokumen ini adalah sumber kanonik untuk **Dashboard Admin**, halaman pengaturan/akun, token tema bersama, dan primitif UI (`resources/js/components/ui/`).
> **Kanonik halaman publik** (beranda `/`, `/katalog`, `/katalog/{produkKatalog}`, dan `error-404`): `DESIGN_PUBLIC.md`.

Dokumen spesifikasi teknis, standar visual, arsitektur tema agnostik (Light/Dark/Dual), ergonomi *micro-craft*, protokol audit sistem eksisting, responsif multi-device, spesifikasi PWA native-feel, serta panduan diskresi otonom AI Agent untuk membangun aplikasi kerja yang gesit, padat data, minim beban kognitif, dan berkinerja ekstrem.

---

## 1. Manifesto & Filosofi Utama (Core Philosophy)

> *"Desain yang non-cluttering, tidak membebani otak dan mata untuk memproses informasi (non-overwhelming), sangat padat (very compact), utilitarian, berfokus penuh pada UX, minimalis, profesional, dan berakar pada riset HCI yang terbukti. Kompatibel sempurna dengan arsitektur Light Mode murni, Dark Mode murni, maupun Dual-Mode otomatis/toggleable tanpa penurunan keterbacaan. Warna hidup tanpa menyilaukan (lively without distraction, never dull), didukung konsistensi kosakata (vocabulary) yang tak tergoyahkan di seluruh ekosistem: satu konsep memiliki tepat satu nama baku di UI, label, URL, pesan kesalahan, hingga ekspor CSV. Dibangun dengan standar rekayasa performa ekstrem dan perhatian obsesif pada detail perkakas, QoL, micro-craft optik, serta animasi mikro yang harmonis dan interruptible tanpa memperlambat sistem."*

### Mandat & Otonomi Filosofis AI Agent

- **Prinsip Arah, Bukan Belenggu:** Manifesto ini kompas niat. Agent tidak boleh terjebak *analysis paralysis* hanya karena suatu skenario belum disebut eksplisit.
- **Otonomi Ekstrapolasi:** Agent berwenang mengekstrapolasi filosofi ini ke keputusan visual, kosakata, ergonomi, atau arsitektural baru selama hasilnya membuat interaksi lebih gesit, tenang secara kognitif, dan estetis.

---

## 2. Landasan Teori Riset & Ergonomi Kognitif (HCI Foundations)

Setiap keputusan desain, modifikasi kode, pilihan tema, dan penyederhanaan alur wajib selaras dengan prinsip ilmiah berikut:

1. **Doherty Threshold (IBM Research, 1982):** Feedback dan respons visual berada di bawah **150–200ms** (maksimal 400ms) agar pengguna tetap dalam *flow state*.
2. **Sweller's Cognitive Load Theory:** Minimalkan beban memori kerja (*working memory*); nol ornamen tanpa fungsi dan nol tabrakan warna pelangi (*rainbow chips*). Warna aksen hanya muncul untuk indikator status kritis.
3. **Edward Tufte's Data-Ink Ratio:** Maksimalkan proporsi piksel untuk data substantif. Pangkas garis kotak tebal, bayangan gelap pekat, pembungkus kartu berlebih, dan teks kapital menyeluruh (*ALL-CAPS*).
4. **Keystroke-Level Model (KLM) & GOMS:** Tekan pergantian mouse-ke-keyboard lewat alur *keyboard-first* di desktop, gestur *thumb-zone* di mobile, dan eksekusi *batch*.
5. **Fitts's Law & Hick-Hyman Law:** Target klik krusial berada di posisi ergonomis dengan area tangkap terukur dan *zero layout shift*; batasi pilihan simultan via *progressive disclosure*.
6. **Gestalt Principles (Proximity, Continuity, Closure):** Struktur grup elemen diatur melalui spasi fungsional dan garis pembagi tipis, bukan kotak bertumpuk.
7. **Perceptual Contrast & Chromatic Ergonomics (APCA & Weber-Fechner):** Hindari kontras ekstrem `#000000` vs `#FFFFFF` (pemicu *halation*); jaga kurva luminansi lembut namun tajam, bebas neon norak maupun abu-abu pucat mati (*dull hospital gray*).
8. **Cognitive Fluency & Ubiquitous Language (NNg & DDD):** Pengguna memindai (*scan*), bukan membaca kata demi kata. Istilah di UI, model data, filter, dialog, dan pesan error wajib 100% seragam.

### Mandat & Otonomi Teoretis AI Agent

- Teori di atas adalah standar minimum (*floor, not ceiling*). Agent berwenang mengintegrasikan prinsip ergonomi visual mutakhir (*Distributed Cognition, Optical Geometry, Saccadic Suppression, Fitts's Target Expansion*) secara mandiri demi kenyamanan biologis dan kecepatan pengguna.

---

## 3. Protokol Audit Menyeluruh Kode & Alur Eksisting (Exhaustive Flow & Codebase Audit)

Agent bertindak sebagai auditor ergonomis aktif yang membedah inefisiensi pada sistem berjalan menggunakan kosakata aksi terstruktur (`audit`, `distill`, `harden`, `polish`):

### A. Audit Eliminasi Alur Berlebih (Friction & Dead Flow Elimination)

- **Pangkas Langkah Tak Perlu:** Ringkas proses multi-langkah menjadi aksi 1-klik, inline-edit, atau pemicu dari *command palette*.
- **Penghapusan Konfirmasi Birokratis:** Aksi non-destruktif yang mudah dibatalkan (*reversible*) memakai pola *optimistic action + instant undo toast*, bukan dialog konfirmasi berulang.
- **Eliminasi Dead Clicks & Teks Terisolasi:** Ubah teks entitas terkait (ID Lahan, Petani Mitra, Chapter Pasar, Kecamatan, Jenis Produk) menjadi tautan navigasi aktif melalui `EntityLink` (`KAMUS_KOSAKATA.md` Bab 16).

### B. Audit Aksesibilitas Data & Deep-Linking

- **URL State Synchronization:** Sinkronkan filter aktif, tab seleksi, pencarian, urutan, dan nomor halaman ke parameter URL agar dapat di-*bookmark* dan dibagikan.
- **Contextual Peek:** Sediakan *quick preview* (hover popover ringkas di desktop, long-press peek di mobile) agar pengguna tidak perlu berpindah halaman hanya untuk mengintip informasi pelengkap.
- **Penyaring Tanpa Kontrol Wajib Berwujud:** Setiap penyaring URL tanpa kontrol di halaman dan setiap lingkup peran tampil sebagai chip di baris alat (`KAMUS_KOSAKATA.md` Bab 16). Tautan yang mendarat tanpa baris sasarannya memberi pesan dan membersihkan parameternya.
- **Chip Memakai Permukaan Kontrol & Menempel pada Tabel:** Chip memakai `bg-card` + `border-border/80`, nilai di `text-foreground` (awalan di `text-muted-foreground`), dipotong elips bila panjang, dan jaraknya ke tabel lebih rapat daripada ke baris alat di atasnya (tetap terlihat di mode kisi maupun tabel).

### C. Audit Terminologi & Fragmentasi Kosakata (Vocabulary Drift Audit)

- **Pembersihan Disonansi:** Hapus sinonim liar di file UI, form, toast, tooltip, dan error backend; paksa standarisasi ke satu istilah resmi `KAMUS_KOSAKATA.md`.
- **Pembersihan Jargon Database:** Terjemahkan error teknis (mis. *foreign key constraint failure*) menjadi kalimat Bahasa Indonesia operasional yang jelas bagi pengguna.

### D. Audit Kompatibilitas Tema (Light / Dark / Dual Audit)

- Hapus seluruh *hardcoded hex colors* (mis. `#ffffff`, `#181d17`) dari komponen TSX; konversi ke CSS variables / semantic theme tokens (`resources/css/app.css`).

### E. Steering Verbs: `distill`, `harden`, & `polish` (Anti-Slop & Kelengkapan State)

- **`distill` (Anti-Card Overuse):** Pada area berdensitas tinggi, dilarang membungkus setiap metrik/daftar dalam kartu berbingkai jika tidak ada kebutuhan elevasi (*z-index*). Pisahkan grup logis dengan `border-t`, `divide-y`, atau ruang negatif.
- **`harden` (Ketahanan Data & Overflow):** Uji komponen terhadap nama entitas/kecamatan panjang Bahasa Indonesia. Wajib pasang `min-w-0`, `truncate` atau `overflow-wrap: break-word`, dan `overflow-x: clip` pada `html`/`body` (bukan `100vw`); track grid fleksibel wajib memakai `minmax(0, 1fr)`.
- **`polish` (Siklus State Lengkap):** Setiap komponen interaktif wajib memiliki 4 state utuh: **Loading** (skeleton berdimensi layout asli; tombol memuat memakai spinner tanpa mengubah lebar tombol dan dilarang teks `Loading...` per `KAMUS_KOSAKATA.md`), **Empty** (pola Bab 10.2 kamus), **Error** (pesan inline tepat di bawah kontrol), dan **Focus/Disabled**.

### F. Mandat & Otonomi Audit AI Agent

- **Proaktif Merombak Inefisiensi & Klausul Audit Terbuka:** Saat menyentuh kode lama, Agent wajib menuntaskan segala bentuk friksi antarmuka (latensi klik, kontras tema rusak, navigasi buntu, overflow layar kecil) tanpa menunggu perintah terpisah.

---

## 4. Detail Perkakas, Utilitas, Form, & Peningkat Kualitas Hidup (Tools, Utility, & Flow)

Antarmuka dashboard dirancang sebagai alat kerja presisi (*pro-grade workbench*):

### A. Bulk Operations & Multi-Select Flow

- **Batch Action Bar & Bulk Edit:** Bilah aksi mengambang (*floating*) muncul instan saat >= 1 baris dipilih; mendukung edit atribut bersama (status, kategori, penanggung jawab, tanggal) sekaligus dalam satu drawer/modal.
- **Range Selection & Batch Destructive Confirmation:** Dukung `Shift + Click` / *marquee selection*; hapus massal divalidasi dengan ringkasan jumlah dan nama objek secara eksplisit.

### B. Drag & Drop Capabilities

- **Reorderable Rows & Cards:** Seret baris/kartu 60 FPS dengan *insertion guide* presisi dan handle sentuh di mobile.
- **Drag-to-Upload & Column Control:** Area drop file dengan feedback visual seketika serta penyesuaian lebar/urutan kolom tabel sesuai preferensi kerja.

### C. Keyboard-First & Speed Tools

- **Command Palette Global (`Ctrl + K` / `Cmd + K`):** Pencarian instan lintas entitas dan aksi cepat tanpa melepas tangan dari keyboard.
- **Contextual Shortcuts & Quick Add Slide-Over:** Navigasi panah baris tabel, `Escape` untuk menutup overlay/drawer, `Enter` untuk aksi utama, dan drawer tambah cepat kanan yang berubah menjadi bottom-sheet di viewport kecil.

### D. Anti-Disorientation & QoL Features

- **Drawer Navigation Stack Continuity (`useDrawerHistory`):** Pemicuan form ubah/tambah dari dalam drawer rincian (`openEdit(item, true)`) wajib memulihkan drawer rincian saat tombol kembali (`<` / `onBack`) atau batal ditekan.
- **Zero Scroll Jumping & Locked Table Columns (`table-fixed`):** Pasang `min-height` stabil pada kontainer hasil dan kunci lebar kolom (`table-fixed`) agar perubahan filter/tab tidak membuat kolom bergoyang.
- **Inline Quick Actions & Optimistic UI with Rollback:** Aksi rutin langsung tersedia pada baris/menu kebab ringkas dengan pembaruan state instan di layar dan notifikasi toast cepat ber-tombol *Undo* bila berlaku.

### E. Form Hardening & Manajemen Fokus (Web Ergonomics)

- **Struktur Form Presisi:** Label wajib di atas input (tanpa *floating label*), teks bantu opsional di markup, error inline tepat di bawah input, dengan jarak antar-blok `gap-2`. Pasang atribut `name`, `type`, dan `autocomplete` yang sesuai untuk pengelola kata sandi dan autofill.
- **Anti-Frustrasi Input:** **Dilarang** memblokir atau mematikan fungsi *paste* pada `<input>` maupun `<textarea>`.
- **Visible Focus & Unobstructed Focus:** Gunakan `:focus-visible` (bukan `:focus` polos yang mengganggu klik pointer) dan `:focus-within` pada grup kontrol; elemen *sticky* (header, bilah aksi) dilarang menutupi elemen terfokus; penutupan dialog/drawer wajib mengembalikan fokus ke tombol pemicunya.

### F. Emergent Flow & Mandat Inovasi Alur Kerja AI Agent

- Segala utilitas QoL lanjutan (*quick filter pills, smart copy-paste multi-cell, custom view presets, quick peek hover overlays*) didorong untuk diterapkan proaktif oleh Agent selama terbukti memangkas jumlah klik dan *time-to-task*.

---

## 5. Desain Responsif & Ergonomi Multi-Device (Responsive Pro-Dashboard Ergonomics)

### A. Hierarki Adaptasi Breakpoint

- **Desktop (>= 1024px):** Densitas maksimal dengan sidebar persisten, bento-grid multi-kolom, tabel `table-fixed` penuh, dan grafik berdampingan.
- **Tablet (768px–1023px):** Sidebar melipat menjadi *collapsible icon-rail* atau off-canvas drawer; grid metrik 2 kolom; tabel mengaktifkan *horizontal swipe* dengan kolom identitas terkunci (*sticky*) di kiri.
- **Mobile Handheld (< 768px):**
  - **Top Bar / Bottom Navigation Hybrid:** Navigasi utama dan aksi krusial berada di jangkauan ibu jari (*thumb zone*).
  - **Breadcrumbs Adaptif:** Di atas `<main>` pada seluruh halaman dashboard termasuk `/dashboard`; merekam histori klik navigasi berbasis pointer dengan suffix entitas terfilter (`Data Petani Mitra (Pak Sukardi)`). Pelepasan filter menambah langkah baru agar dapat kembali ke kondisi terfilter; klik item lampau meredupkan item depan tanpa menghapusnya sampai pengguna menimpa dengan rute baru.
  - **Adaptive Table & Drawer to Bottom Sheet:** Tabel dapat beralih ke mode kartu padat (*dense data-cards*); drawer sisi kanan otomatis bertransformasi menjadi *swipe-down bottom sheet*.

### B. Ergonomi Sentuh vs Pointer Presisi (`pointer: fine` vs `pointer: coarse`)

- **Target Sentuh Adaptif (`.touch-target`):** Pada perangkat `pointer: coarse`, area tangkap kontrol interaktif minimal `40x40px` (`44px` disarankan untuk kontrol utama) tanpa membesarkan ukuran huruf visual.
- **Anti-Auto-Zoom Mobile Input:** `<input>`, `<select>`, dan `<textarea>` wajib berukuran font minimal `16px` (`text-base md:text-sm`) pada layar mobile agar iOS Safari tidak melakukan *auto-zoom* saat input difokuskan.
- **Stabilitas Viewport & Safe Area:** Penampang penuh memakai `min-h-[100dvh]` (dilarang `h-screen` atau `100vw`) dan menghormati `env(safe-area-inset-top)` serta `env(safe-area-inset-bottom)`.

### Mandat Penyesuaian Layout Multi-Screen

- Agent berwenang menyusun ulang grid, melipat menu, atau mengalihkan tabel ke *dense-cards* per breakpoint secara mandiri demi menjaga kecepatan aksi mobile setara desktop.

---

## 6. Spesifikasi PWA & Native-Feel Engine (Progressive Web App for Admin)

- **Web App Manifest & App-Like Shell:** Konfigurasi `display: standalone`, `orientation: any`, `theme_color`, dan `background_color` sinkron tema tanpa browser chrome; pasang `overscroll-behavior-y: contain` (mencegah *pull-to-refresh* tak sengaja) dan `touch-action: manipulation` (menghapus jeda sentuh 300ms).
- **Caching & Offline Resilience:** App Shell memakai *Cache-First* (<50ms buka ulang); data operasional memakai *Stale-While-Revalidate*; form laporan saat luring disimpan ke antrean lokal (`IndexedDB` / `LocalStorage`) dan dikirim otomatis lewat Background Sync saat koneksi pulih disertai status sinkronisasi yang jelas.
- **Hardware & Native API:** Haptic micro-feedback (`navigator.vibrate(10-15)`) pada aksi sukses penting serta Badging API (`setAppBadge`) untuk menandai jumlah pengajuan menunggu pada ikon aplikasi.
- **Otonomi PWA Agent:** Bebas mengoptimalkan *caching*, integrasi *Web Share*, *File System Access*, *Storage Persistence*, *Screen Wake Lock*, dan *splash screen*.

---

## 7. Harmonisasi Warna Perseptual & Arsitektur Tema Agnostik (Light, Dark, & Dual Mode)

### A. Arsitektur Tema Tri-Mode (Tri-Mode Token Architecture)

Seluruh warna wajib melalui Semantic CSS Variables (`resources/css/app.css`): mendukung mode terang murni (`:root`), mode gelap obsidian (`.dark`, bukan `#000000` murni guna mencegah *OLED smearing*), dan mode ganda otomatis/toggleable.

### B. Kalibrasi Kroma & Kontras Perseptual (APCA / OKLCH Balance)

- **Kroma Terukur:** Permukaan dasar menggunakan tint organik halus (OKLCH Chroma `~0.01–0.03`), bukan abu-abu mati; aksen primer hijau botani (Chroma `~0.10–0.14`) bebas warna neon atau gradien ungu AI generik.
- **Kontras Lembut:** Teks utama mode terang (`#141f17`) di atas kanvas organik (`#f6fbf1`) dan kartu (`#ffffff`); mode gelap memakai teks off-white (`#f4f4f5`) di atas kanvas (`#09090b`) dan kartu bertingkat (`#141517`), lolos standar WCAG AA / APCA (`Lc >= 60–75`).

### C. Palet Semantik 4 Status (Restrained Semantic Quadrant)

- **Sukses:** Light tint hijau segar + teks hutan tua; Dark tint pinus transparan + teks mint cerah (`--status-success*`).
- **Peringatan:** Light tint amber pucat + teks cokelat hangat; Dark tint tembaga gelap + teks kuning emas (`--status-warning*`).
- **Bahaya:** Light tint mawar pucat + teks merah bata; Dark tint maroon gelap + teks koral cerah (`--status-danger*`).
- **Netral:** Light tint sage/slate + teks abu-hijau; Dark tint slate gelap + teks abu-biru (`--status-neutral*`).
- **Aturan Anti-Pelangi:** Dilarang memberi warna berbeda pada chip data kategori setara; warna aksen hanya mewakili status operasional.

### D. Kedalaman Estetis Hidup (Organic Ambient & Depth)

- **Shadows vs Borders (Elevasi Terkalibrasi):** Mode terang memakai *layered tinted shadow* berpigmen botani (`--shadow-botanical-sm`, `--shadow-botanical`, `--shadow-botanical-md`); mode gelap bertumpu pada *hairline border* 1px semi-transparan (`rgba(255, 255, 255, 0.08)`) dan jenjang lightness permukaan.
- **Lapisan Foto & Ambient Gradient:** Badge/teks di atas foto memakai `--overlay`, `--overlay-foreground`, dan `--overlay-border`; sapuan gradien radial latar dipertahankan sangat pudar (`alpha < 0.04`).
- **Otonomi Tema Agent:** Agent mendeteksi dan menjaga konsistensi token di seluruh mode tanpa *hardcoded hex*.

---

## 8. Standar Kosakata Terpadu & Salinan Teks Efisien (Ubiquitous Language & Plain Microcopy)

### A. Prinsip Konsistensi Kosakata Mutlak

- **Satu Konsep, Tepat Satu Nama:** Konsisten menembus 7 permukaan (`Sidebar == Judul == Tabel == Tombol == Toast == URL == CSV & Error`). Dilarang sinonim bergantian maupun jargon basis data.
- **Action-First Microcopy & Anti-Yapping:** Dahulukan verba spesifik (`Tambah Chapter`, `Ekspor CSV`, `Hapus Lahan`); dilarang tombol ambigu (`OK`, `Proses`, `Ya`) dan dilarang subtitle dekoratif tanpa nilai operasional.

### B. Kamus Padanan Istilah Baku Sistem

> **Kanonik:** `KAMUS_KOSAKATA.md`. Seluruh istilah entitas, status, aksi, header CSV, microcopy, daftar istilah terlarang, dan parameter URL merujuk satu berkas tersebut (ringkasan domain di `CONTEXT.md`).

### C. Penulisan Angka, Waktu, & Format Data (Scannable Formatting)

- Satuan menyertai angka dengan spasi (`12,5 Ton`, `800 Kg`, `8.000 m²`), format desimal koma `,` dan ribuan titik `.` (`toLocaleString('id-ID')`).
- Waktu relatif ringkas (`5 mnt lalu`, `2 jam lalu`, `10 Ags 2026`); satuan baku: berat `Ton`/`Kg`, luas `m²` (`Ha` dilarang), populasi `Batang`, bibit `cm`, umur `HST`, durasi `H-<N>`.

### D. Sumber Tunggal Kebenaran & Otonomi Kosakata

- Kamus memutus seluruh **teks yang dirender ke pengguna**, bukan identifier kode (variabel, fungsi, kelas CSS, atau kolom DB berbahasa Inggris tetap sah). Agent wajib menegakkan kamus otomatis di setiap edit.

---

## 9. Visual, Densitas, & Geometri Mikro (Aesthetics, Density, & Micro-Craft)

- **Sangat Padat & Skala Terukur:** Skala spasi mikro `4px`, `8px`, `12px`, `16px`. Tipografi `Plus Jakarta Sans`: judul halaman `24–28px`, judul seksi `15–16px`, isi/tabel `13–14px`, meta `11–12px`. Ikonografi `lucide-react` ringkas (`size-6` chip, `size-3.5`–`size-4` ikon) dengan ketebalan garis seragam.
- **Angka Tabular vs Monospace (`RULES.md` §3):** Angka bisnis wajib memakai `Plus Jakarta Sans` + `tabular-nums`; `JetBrains Mono` (`font-mono`) **hanya** untuk identifier mesin (`L-AJI-001`, `KEC-04`, UUID, token).
- **Concentric Border Radius (Geometri Bersarang):** Kontainer bersarang wajib memenuhi $R_{\text{luar}} = R_{\text{dalam}} + \text{padding}$ (contoh: pembungkus `rounded-xl` dengan padding `4px` membungkus elemen `rounded-lg`) agar kelengkungan sudut harmonis secara optik.
- **Optical Alignment & Smart Wrapping:** Koreksi pergeseran visual (`1–2px`) untuk ikon asimetris di dalam tombol/badge agar terasa tengah secara optik; gunakan `text-wrap: balance` pada judul dan `text-wrap: pretty` pada deskripsi/paragraf agar bebas *orphan word*.
- **Otonomi Estetika:** Pedoman proporsi dapat disesuaikan terhadap kepadatan data komponen asalkan tidak melanggar kontras APCA/WCAG AA dan keselarasan optik.

---

## 10. Filosofi Animasi Mikro & Standar Interaksi (Choreographed Motion)

Animasi adalah pemandu kognisi yang cepat dan dapat diinterupsi (*interruptible*), bukan ornamen:

- **Matriks Frekuensi Animasi (Kewajiban Kecepatan):**
  - **100+ kali/hari** (buka/tutup `Ctrl+K` Command Palette, navigasi panah tabel): **0ms — tanpa animasi sama sekali.**
  - **Puluhan kali/hari** (tekan tombol `:active`, hover baris, switch tab): Feedback tekan `active:scale-[0.97]` durasi `100–160ms`; indikator tab sliding `150–200ms`.
  - **Sesekali** (dropdown, select, popover, toast, drawer): Dropdown/popover `150–250ms`; drawer/modal `200–350ms` (transisi keluar lebih cepat daripada masuk).
- **Kurva & Properti GPU:** Gunakan *ease-out* tegas (`--ease-out-quart: cubic-bezier(0.165, 0.84, 0.44, 1)`); **dilarang** `ease-in` untuk elemen UI masuk karena terasa lamban, dan **dilarang** `transition: all` maupun animasi `width`/`height`/`top`/`left`. Animasikan hanya `transform`, `opacity`, dan `clip-path`.
- **Pola Interaksi yang Diterapkan:**
  - **Sliding Pill Segmented Tabs:** Indikator seleksi meluncur antar opsi via `translateX`.
  - **Data Growth & SVG Path Draw-In:** Batang grafik tumbuh dari bawah secara proporsional ber-stagger dan kurva garis tergambar via `stroke-dashoffset` halus pada frame pertama.
  - **Filter Result Fade & State Continuity:** Pembaruan baris saat filter memakai *fade-in* cepat `150ms` tanpa pergeseran kolom; buka drawer/modal/popover/bottom sheet memakai transisi transparan-ke-padat dengan geser mikro `4px`.
- **Origin-Aware Radix Popovers & Skala Masuk:** Popover, Dropdown, dan Select wajib mewarisi `transform-origin` pemicu (`var(--radix-popover-content-transform-origin)` / `--radix-dropdown-menu-content-transform-origin`); hanya Modal/Dialog yang tetap `center`. Elemen masuk mulai dari `scale(0.95)` + `opacity: 0` (**dilarang** `scale(0)`).
- **Instant Subsequent Tooltips:** Tooltip pertama boleh bertransisi singkat, namun perpindahan cepat antar-tooltip bersebelahan wajib tampil instan (`0ms` tunda & durasi) lewat `<TooltipProvider>`.
- **Interruptible Transitions & Touch Hover Gate:** Utamakan CSS `transition` (atau `@starting-style`) untuk UI dinamis agar berbalik mulus jika diinterupsi di tengah jalan. Bungkus efek `:hover` transformasi dengan `@media (hover: hover) and (pointer: fine)` agar perangkat sentuh bebas *sticky hover*.
- **Larangan Keras (Anti-Patterns):**
  1. **DILARANG Casino Roll / Slot Machine:** Angka KPI wajib tampil instan sejak frame pertama.
  2. **DILARANG Hover-Lift Palsu:** Kartu statis pembacaan data dilarang melayang saat kursor lewat.
  3. **DILARANG Perpetual Infinite Loop:** Kartu dashboard tidak boleh beranimasi berulang terus-menerus tanpa henti (memicu beban kognitif dan CPU).
- **Kebebasan Berkreasi Terarah:** Selama menghindari larangan di atas dan menjaga zero-latency serta nol CLS, Agent bebas merancang koreografi mikro baru yang presisi.

---

## 11. Standar Rekayasa Performa Ekstrem (Performance Nerd Manifesto)

1. **Zero Heavy Visualization Dependencies:** Grafik tren, batang, donut, dan sparkline dibangun murni dengan inline SVG modular atau canvas native tanpa pustaka chart ratusan kilobyte.
2. **Isolasi Render & Flat DOM:** Isolasi state input pencarian/tab dan jaga kedalaman DOM tetap dangkal; hindari pembaruan CSS variable berantai di parent beranak banyak selama drag frame-by-frame (manipulasi `transform` langsung di elemen target).
3. **Blur & Texture Guardrail:** `backdrop-blur` hanya boleh di elemen `fixed`/`sticky` (header/overlay), **dilarang** di kontainer yang di-scroll agar 60 FPS terjaga di perangkat mobile.
4. **Motion Preference:** Wajib menghormati `@media (prefers-reduced-motion: reduce)` di `resources/css/app.css` (ubah gerak posisi menjadi transisi instan `0.01ms` / pudar ringan).

---

## 12. Protokol Eksekusi, Audit Proaktif, & Diskresi Otonom AI Agent (Agent Decision Framework)

1. **The Quality Floor, Not The Ceiling:** Dokumen ini standar minimum kelayakan; Agent didorong melampaui standar selama selaras dengan ketenangan visual dan performa ekstrem.
2. **Anti-Paralysis Default:** Instruksi ambigu diekstrapolasi langsung ke solusi paling ergonomis (filter locked, URL sync, deep-links, sheet adaptif, state lengkap) tanpa bertanya hal teknis sepele.
3. **Mandat Audit Proaktif:** Setiap sentuhan ke komponen lama sekaligus membereskan padding boros, hardcoded color, kosakata menyimpang, `transition: all`, dan kolom berpotensi bergoyang.
4. **User-Velocity Override:** Efisiensi kerja pengguna di lapangan selalu mengalahkan kekakuan aturan kosmetik.
5. **Self-Correction Guardrails:** Verifikasi sendiri sebelum selesai — nol galat tipe, nol layout shift, aksesibilitas `:focus-visible`, kepatuhan `KAMUS_KOSAKATA.md`, dan Doherty Threshold `< 200ms`.

---

## 13. Instruksi Cepat / One-Line Directive

> *"Operasikan mode **High-Velocity Ergonomic & Flow-Driven Utilitarian UI** untuk dashboard & komponen inti (atau beralih ke `DESIGN_PUBLIC.md` bila menyentuh beranda/katalog publik): lakukan audit (`distill`, `harden`, `polish`) untuk memangkas klik berlebih, dead clicks, pembungkus kartu tak perlu, dan overflow teks panjang; tegakkan token tema tri-mode, shadows-vs-borders, dan kosakata tunggal `KAMUS_KOSAKATA.md`; penuhi form & fokus hardening (`:focus-visible`, anti-paste-block, input mobile >= 16px, loading button stabil); terapkan micro-craft optik (concentric radius, `text-wrap: balance/pretty`, `tabular-nums` tanpa `font-mono` pada angka bisnis); serta jalankan koreografi animasi cepat `ease-out` (0ms untuk `Ctrl+K`, `active:scale-[0.97]`, popover origin-aware dari `scale(0.95)`, tanpa `transition: all`, tanpa casino roll/hover-lift palsu/infinite loop) dengan performa GPU & SVG native."*
