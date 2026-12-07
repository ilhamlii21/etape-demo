<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\DetailPesanan;
use App\Models\JenisBibitPohon;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanBibit;
use App\Models\LaporanPanen;
use App\Models\LaporanTanam;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\PerubahanData;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\SubBidang;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder data contoh ETAPE-BMS.
 *
 * Prinsip: data didefinisikan sebagai tabel data minimal di satu tempat, lalu
 * disemai oleh method kecil per domain. Tanggal tanam tidak ditulis manual —
 * selalu diturunkan dari spek `jenis_produk` (durasi/interval/siklus) agar
 * band progres yang dihasilkan konsisten dengan `Penanaman::hitungProgress()`.
 */
class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /** Awalan nama lahan; GlobalSearchController memangkasnya saat membentuk badge relasi. */
    private const PREFIX_LAHAN = 'Lahan ';

    /** Rotasi band progres untuk tiap penanaman yang disemai. */
    private const BAND = [
        'tersedia', 'tumbuh', 'tersedia', 'mendekati', 'tersedia',
        'baru', 'habis', 'tumbuh', 'tersedia', 'mendekati',
    ];

    /** Rotasi status pengajuan agar verifikasi punya bahan uji lengkap. */
    private const STATUS_PENGAJUAN = [
        StatusPengajuan::DISETUJUI, StatusPengajuan::DISETUJUI,
        StatusPengajuan::DIAJUKAN, StatusPengajuan::DITOLAK,
        StatusPengajuan::DISETUJUI, StatusPengajuan::DIAJUKAN,
    ];

    /** @var array<string, ChapterPasar> */
    private array $chapter = [];

    /** @var array<string, list<Kecamatan>> */
    private array $kecamatan = [];

    /** @var array<string, User> kunci: nama chapter */
    private array $adminChapter = [];

    /** @var array<string, User> kunci: slug email */
    private array $petani = [];

    /** @var list<Lahan> */
    private array $lahan = [];

    /** @var array<string, JenisTanaman> kunci: nama jenis */
    private array $tanaman = [];

    /** @var array<string, JenisBibitPohon> kunci: nama jenis */
    private array $bibitJenis = [];

    /** @var array<string, BibitPohon> kunci: id bibit */
    private array $bibit = [];

    public function run(): void
    {
        Model::unguard();

        try {
            // Pada lingkungan production, hanya inisialisasi akun admin dan chapter awal tanpa data demo.
            if (app()->isProduction()) {
                $this->call(AdminDanChapterSeeder::class);

                return;
            }

            $this->semaiWilayah();
            $this->semaiPengguna();
            $this->semaiLahan();
            $this->semaiKlasifikasi();
            $this->semaiProduksi();
            $this->semaiPengajuan();
            $this->semaiKatalog();
            $this->semaiPesanan();
        } finally {
            Model::reguard();
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Data
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Peta chapter pasar ke daftar kecamatan binaannya.
     *
     * @return array<string, list<string>>
     */
    private function wilayah(): array
    {
        return [
            'Chapter Ajibarang' => ['Ajibarang', 'Gumelar', 'Pekuncen'],
            'Chapter Wangon' => ['Wangon', 'Lumbir'],
            'Chapter Jatilawang' => ['Jatilawang', 'Rawalo', 'Purwojati'],
            'Chapter Banyumas' => ['Banyumas', 'Patikraja', 'Kebasen', 'Somagede'],
            'Chapter Sumpiuh' => ['Sumpiuh', 'Kemranjen', 'Tambak'],
            'Chapter Sokaraja' => ['Sokaraja', 'Kalibagor', 'Kembaran'],
            'Chapter Wage' => ['Purwokerto Timur', 'Purwokerto Selatan', 'Purwokerto Utara'],
            'Chapter Sumbang' => ['Sumbang', 'Baturraden'],
            'Chapter Karanglewas' => ['Karanglewas', 'Purwokerto Barat'],
            'Chapter Cilongok' => ['Cilongok', 'Kedungbanteng'],
        ];
    }

    /**
     * Petani mitra: [nama, slug email, kelompok tani]. Chapter dibagi rata
     * berdasarkan urutan data.
     *
     * @return list<array{0: string, 1: string, 2: string|null}>
     */
    private function petaniData(): array
    {
        return [
            ['Budi Santoso', 'budi', 'Tani Maju'],
            ['Siti Aminah', 'siti', 'Sri Rejeki'],
            ['Agus Wijaya', 'agus', 'Makmur Sentosa'],
            ['Mulyadi', 'mulyadi', 'Karya Mandiri'],
            ['Suparno', 'parno', 'Bina Tani'],
            ['Suwarno', 'warno', 'Tani Subur'],
            ['Dewi Lestari', 'dewi', 'Berkah Tani'],
            ['Tatang Sutarman', 'tatang', 'Cilongok Makmur'],
            ['Slamet Pujiono', 'slamet', 'Tani Makmur'],
            ['Rukmini', 'rukmini', 'Sri Rejeki'],
            ['Joko Susilo', 'joko', 'Subur Makmur'],
            ['Endang Kusnadi', 'endang', 'Karya Tani'],
            ['Tuminah', 'tuminah', 'Wanita Tani'],
            ['Bambang Riyadi', 'bambang', 'Tani Mulyo'],
            ['Sri Wahyuni', 'sri', 'Berkah Tani'],
            ['Ahmad Fauzi', 'fauzi', 'Bina Tani'],
            ['Nurhayati', 'nurhayati', 'Wanita Tani'],
            ['Sugeng Riyanto', 'sugeng', 'Makmur Sentosa'],
            ['Kartini', 'kartini', 'Sri Rejeki'],
            ['Dedi Mulyana', 'dedi', 'Tani Subur'],
            ['Siti Rohmah', 'rohmah', 'Wanita Tani'],
            ['Warsito', 'warsito', 'Karya Mandiri'],
            ['Yuliana', 'yuliana', 'Berkah Tani'],
            ['Heri Setiawan', 'heri', 'Tani Maju'],
            ['Lasmini', 'lasmini', 'Wanita Tani'],
            ['Ngadiman', 'ngadiman', 'Subur Makmur'],
            ['Painem', 'painem', 'Sri Rejeki'],
            ['Rudi Hartono', 'rudi', 'Bina Tani'],
            ['Sulastri', 'sulastri', 'Wanita Tani'],
            ['Tukiran', 'tukiran', 'Tani Mulyo'],
            ['Wagiman', 'wagiman', 'Karya Tani'],
            ['Yanti Susanti', 'yanti', 'Berkah Tani'],
            ['Zainal Abidin', 'zainal', 'Bina Tani'],
            ['Aminah Sari', 'aminah', 'Wanita Tani'],
            ['Basuki Rahmat', 'basuki', 'Tani Makmur'],
            ['Candra Kirana', 'candra', 'Subur Makmur'],
            ['Darwati', 'darwati', 'Sri Rejeki'],
            ['Edi Susanto', 'edi', 'Karya Mandiri'],
            ['Fatimah', 'fatimah', 'Wanita Tani'],
            ['Gunawan Wibisono', 'gunawan', 'Tani Subur'],
            ['Hartini', 'hartini', 'Wanita Tani'],
            ['Imam Syafii', 'imam', 'Bina Tani'],
            ['Jumiati', 'jumiati', 'Berkah Tani'],
            ['Karsono', 'karsono', 'Tani Mulyo'],
            ['Lilis Suryani', 'lilis', 'Wanita Tani'],
            ['Marsudi', 'marsudi', 'Karya Tani'],
            ['Ningsih', 'ningsih', 'Sri Rejeki'],
            ['Oetomo', 'oetomo', 'Tani Makmur'],
            ['Partini', 'partini', 'Wanita Tani'],
            ['Qomarudin', 'qomarudin', 'Bina Tani'],
            ['Ratna Dewi', 'ratna', 'Berkah Tani'],
            ['Sarjono', 'sarjono', 'Subur Makmur'],
            ['Triyono', 'triyono', 'Karya Mandiri'],
            ['Umi Kalsum', 'umi', 'Wanita Tani'],
            ['Waluyo', 'waluyo', 'Tani Subur'],
            ['Yatmi', 'yatmi', 'Sri Rejeki'],
            ['Zubaidah', 'zubaidah', 'Wanita Tani'],
            ['Aris Munandar', 'aris', 'Tani Maju'],
            ['Bekti Rahayu', 'bekti', 'Berkah Tani'],
            ['Cahyo Purnomo', 'cahyo', 'Karya Tani'],
        ];
    }

    /**
     * Jenis produk tanaman: [nama, jalur klasifikasi, durasi, pola, interval, siklus].
     * Nilai interval/siklus hanya dipakai bila pola panen berulang.
     *
     * @return list<array{0: string, 1: string, 2: int, 3: PolaPanen, 4: int, 5: int}>
     */
    private function jenisData(): array
    {
        $sekali = PolaPanen::SEKALI_PANEN;

        return [
            // Sayuran daun
            ['Selada Hidroponik', 'Pertanian|Sayuran|Sayuran Daun', 35, $sekali, 0, 0],
            ['Kangkung Darat', 'Pertanian|Sayuran|Sayuran Daun', 30, $sekali, 0, 0],
            ['Bayam Hijau', 'Pertanian|Sayuran|Sayuran Daun', 28, $sekali, 0, 0],
            ['Sawi Hijau', 'Pertanian|Sayuran|Sayuran Daun', 35, $sekali, 0, 0],
            ['Pakcoy', 'Pertanian|Sayuran|Sayuran Daun', 32, $sekali, 0, 0],
            // Sayuran buah
            ['Tomat Sayur Grade A', 'Pertanian|Sayuran|Sayuran Buah', 70, PolaPanen::PANEN_BERULANG, 5, 12],
            ['Terong Ungu', 'Pertanian|Sayuran|Sayuran Buah', 75, PolaPanen::PANEN_BERULANG, 7, 8],
            ['Timun Lokal', 'Pertanian|Sayuran|Sayuran Buah', 45, PolaPanen::PANEN_BERULANG, 3, 15],
            ['Kubis Organik', 'Pertanian|Sayuran|Sayuran Buah', 80, $sekali, 0, 0],
            ['Wortel Brastagi', 'Pertanian|Sayuran|Sayuran Buah', 95, $sekali, 0, 0],
            // Bumbu dapur
            ['Cabai Rawit Merah', 'Pertanian|Sayuran|Bumbu Dapur', 75, PolaPanen::PANEN_BERULANG, 7, 10],
            ['Cabai Merah Keriting', 'Pertanian|Sayuran|Bumbu Dapur', 85, PolaPanen::PANEN_BERULANG, 7, 8],
            ['Bawang Merah Bima Brebes', 'Pertanian|Sayuran|Bumbu Dapur', 60, $sekali, 0, 0],
            ['Bawang Putih Sinco', 'Pertanian|Sayuran|Bumbu Dapur', 90, $sekali, 0, 0],
            ['Kemangi', 'Pertanian|Sayuran|Bumbu Dapur', 40, PolaPanen::PANEN_BERULANG, 10, 6],
            // Padi-padian
            ['Beras Pandan Wangi', 'Pertanian|Tanaman Pangan|Beras & Padi-Padian', 110, $sekali, 0, 0],
            ['Beras Mentik Wangi', 'Pertanian|Tanaman Pangan|Beras & Padi-Padian', 115, $sekali, 0, 0],
            ['Beras IR64', 'Pertanian|Tanaman Pangan|Beras & Padi-Padian', 105, $sekali, 0, 0],
            // Palawija
            ['Jagung Manis Hibrida', 'Pertanian|Tanaman Pangan|Palawija & Umbi', 70, $sekali, 0, 0],
            ['Singkong Gajah', 'Pertanian|Tanaman Pangan|Palawija & Umbi', 240, $sekali, 0, 0],
            ['Ubi Jalar Cilembu', 'Pertanian|Tanaman Pangan|Palawija & Umbi', 120, $sekali, 0, 0],
            ['Kacang Tanah Lokal', 'Pertanian|Tanaman Pangan|Palawija & Umbi', 100, $sekali, 0, 0],
            ['Kedelai Grobogan', 'Pertanian|Tanaman Pangan|Palawija & Umbi', 85, $sekali, 0, 0],
            // Buah
            ['Melon Golden Aroma', 'Pertanian|Hortikultura & Buah|Buah-buahan', 65, $sekali, 0, 0],
            ['Semangka Inul', 'Pertanian|Hortikultura & Buah|Buah-buahan', 70, $sekali, 0, 0],
            ['Pepaya California', 'Pertanian|Hortikultura & Buah|Buah-buahan', 180, PolaPanen::PANEN_BERULANG, 14, 10],
            ['Pisang Cavendish', 'Pertanian|Hortikultura & Buah|Buah-buahan', 300, PolaPanen::PANEN_BERULANG, 21, 8],
            ['Jambu Kristal', 'Pertanian|Hortikultura & Buah|Buah Tropis', 300, PolaPanen::PANEN_BERULANG, 30, 6],
            ['Alpukat Mentega', 'Pertanian|Hortikultura & Buah|Buah Tropis', 365, $sekali, 0, 0],
            // Tanaman hias
            ['Krisan Potong', 'Pertanian|Hortikultura & Buah|Bunga & Tanaman Hias', 90, PolaPanen::PANEN_BERULANG, 7, 6],
            ['Anggrek Bulan', 'Pertanian|Hortikultura & Buah|Bunga & Tanaman Hias', 180, $sekali, 0, 0],
            // Perkebunan
            ['Kopi Robusta Banyumas', 'Perkebunan|Kopi & Kakao|Kopi Robusta', 730, $sekali, 0, 0],
            ['Kakao Forastero', 'Perkebunan|Kopi & Kakao|Kakao', 730, $sekali, 0, 0],
            ['Kelapa Dalam', 'Perkebunan|Kelapa & Sawit|Kelapa Dalam', 1095, PolaPanen::PANEN_BERULANG, 30, 12],
            ['Cengkeh Zanzibar', 'Perkebunan|Kelapa & Sawit|Tanaman Rempah', 1460, $sekali, 0, 0],
            // Peternakan
            ['Sapi Potong Simental', 'Peternakan|Ternak Besar|Sapi Potong', 540, $sekali, 0, 0],
            ['Kambing Etawa', 'Peternakan|Ternak Besar|Kambing', 270, $sekali, 0, 0],
            ['Ayam Kampung Super', 'Peternakan|Ternak Unggas|Ayam Kampung', 70, $sekali, 0, 0],
            ['Bebek Mojosongo', 'Peternakan|Ternak Unggas|Bebek', 90, $sekali, 0, 0],
            // Perikanan
            ['Lele Sangkuriang', 'Perikanan|Budidaya Air Tawar|Lele', 90, $sekali, 0, 0],
            ['Nila Gift', 'Perikanan|Budidaya Air Tawar|Nila', 120, $sekali, 0, 0],
            ['Gurame Soang', 'Perikanan|Budidaya Air Tawar|Gurame', 240, $sekali, 0, 0],
            ['Bandeng', 'Perikanan|Budidaya Air Payau|Bandeng', 180, $sekali, 0, 0],
            ['Udang Vaname', 'Perikanan|Budidaya Air Payau|Udang', 120, $sekali, 0, 0],
        ];
    }

    /**
     * Bibit pohon: [nama jenis, jalur klasifikasi, metode perbanyakan].
     *
     * @return list<array{0: string, 1: string, 2: MetodePerbanyakan}>
     */
    private function bibitData(): array
    {
        $jalur = 'Perkebunan|Hasil Hutan & Kayu|Bibit Pohon Kayu';

        return [
            ['Bibit Jati Umur 6 Bulan', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Sengon Laut', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Mahoni', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Albasia', $jalur, MetodePerbanyakan::STEK],
            ['Bibit Akasia Mangium', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Kayu Putih', $jalur, MetodePerbanyakan::STEK],
            ['Bibit Jabon Putih', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Pinus Merkusii', $jalur, MetodePerbanyakan::BIBIT],
            ['Bibit Cendana Wangi', $jalur, MetodePerbanyakan::CANGKOK],
            ['Bibit Gaharu Aquilaria', $jalur, MetodePerbanyakan::OKULASI],
        ];
    }

    /**
     * URL foto contoh untuk laporan, dirotasi.
     *
     * @return list<string>
     */
    private function fotoData(): array
    {
        return [
            'https://images.unsplash.com/photo-1592924357228-91a4daadcfea',
            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09',
            'https://images.unsplash.com/photo-1500382017468-9049fed747ef',
            'https://images.unsplash.com/photo-1536657464919-892534f60d6e',
        ];
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Seeding
    // ─────────────────────────────────────────────────────────────────────────

    private function semaiWilayah(): void
    {
        foreach ($this->wilayah() as $namaChapter => $daftarKecamatan) {
            $chapter = ChapterPasar::firstOrCreate(['nama' => $namaChapter]);
            $this->chapter[$namaChapter] = $chapter;

            foreach ($daftarKecamatan as $namaKecamatan) {
                $this->kecamatan[$namaChapter][] = Kecamatan::firstOrCreate([
                    'nama' => 'Kecamatan '.$namaKecamatan,
                    'chapter_pasar_id' => $chapter->id,
                ]);
            }
        }
    }

    private function semaiPengguna(): void
    {
        // 1. Super Admin
        User::updateOrCreate(['email' => 'admin@etape.com'], [
            'nama' => 'Pak Fuad (Super Admin)',
            'password' => Hash::make('password'),
            'role' => 'super_admin',
            'kontak' => '081234567890',
            'email_verified_at' => Carbon::now(),
        ]);
        User::updateOrCreate(['email' => 'fuad@etape.com'], [
            'nama' => 'Pak Fuad',
            'password' => Hash::make('password'),
            'role' => 'super_admin',
            'kontak' => '081234567890',
            'email_verified_at' => Carbon::now(),
        ]);

        // 2. Admin Pusat
        User::updateOrCreate(['email' => 'adminpusat@etape.com'], [
            'nama' => 'Reyner (Admin Pusat)',
            'password' => Hash::make('password'),
            'role' => 'admin_pusat',
            'kontak' => '081234567891',
            'email_verified_at' => Carbon::now(),
        ]);
        User::updateOrCreate(['email' => 'reyner@etape.com'], [
            'nama' => 'Reyner',
            'password' => Hash::make('password'),
            'role' => 'admin_pusat',
            'kontak' => '081234567891',
            'email_verified_at' => Carbon::now(),
        ]);
        User::updateOrCreate(['email' => 'adminpusat2@etape.com'], [
            'nama' => 'Ibu Ratna (Admin Pusat)',
            'password' => Hash::make('password'),
            'role' => 'admin_pusat',
            'kontak' => '081234567871',
            'email_verified_at' => Carbon::now(),
        ]);

        // 3. Admin Chapter
        $nomor = 880;

        foreach ($this->chapter as $namaChapter => $chapter) {
            $slug = strtolower(str_replace('Chapter ', '', $namaChapter));
            $email = $slug === 'ajibarang' ? 'adminchapter@etape.com' : "admin.{$slug}@etape.com";
            $nama = $slug === 'ajibarang' ? 'Pak Arie (Admin Chapter Ajibarang)' : $this->namaAdminChapter($namaChapter);

            $this->adminChapter[$namaChapter] = User::updateOrCreate(['email' => $email], [
                'nama' => $nama,
                'password' => Hash::make('password'),
                'role' => 'admin_chapter',
                'chapter_pasar_id' => $chapter->id,
                'kontak' => '0812345'.str_pad((string) $nomor++, 5, '0', STR_PAD_LEFT),
                'email_verified_at' => Carbon::now(),
            ]);

            if ($slug === 'ajibarang') {
                User::updateOrCreate(['email' => 'arie@etape.com'], [
                    'nama' => 'Pak Arie',
                    'password' => Hash::make('password'),
                    'role' => 'admin_chapter',
                    'chapter_pasar_id' => $chapter->id,
                    'kontak' => '0855258691656',
                    'email_verified_at' => Carbon::now(),
                ]);
            }
        }

        // 4. Petani Mitra (60 orang)
        foreach ($this->petaniData() as $i => [$nama, $slug, $poktan]) {
            $daftarChapter = array_keys($this->chapter);
            $namaChapter = $daftarChapter[$i % count($daftarChapter)];

            $this->petani[$slug] = User::updateOrCreate(['email' => "{$slug}@etape.com"], [
                'nama' => $nama,
                'password' => Hash::make('password'),
                'role' => 'petani',
                'chapter_pasar_id' => $this->chapter[$namaChapter]->id,
                'kontak' => '0812345'.str_pad((string) (10000 + $i), 5, '0', STR_PAD_LEFT),
                'kelompok_tani' => $poktan,
                'email_verified_at' => Carbon::now(),
            ]);
        }
    }

    private function semaiLahan(): void
    {
        // Peta chapter_pasar_id -> nama chapter, untuk melacak kecamatan mana
        // yang boleh dipakai petani tersebut.
        $chapterIdKeNama = [];

        foreach ($this->chapter as $namaChapter => $chapter) {
            $chapterIdKeNama[$chapter->id] = $namaChapter;
        }

        $i = 0;

        foreach ($this->petani as $petani) {
            $namaChapter = $chapterIdKeNama[$petani->chapter_pasar_id ?? ''] ?? null;

            if ($namaChapter === null) {
                continue;
            }

            $daftarKecamatan = $this->kecamatan[$namaChapter];
            $jumlah = 2 + ($i % 2);

            for ($n = 1; $n <= $jumlah; $n++) {
                $kecamatan = $daftarKecamatan[($i + $n) % count($daftarKecamatan)];
                $luas = 2000.0 + (float) ($this->variasi($i * 10 + $n, 0, 20) * 500);
                $status = match (true) {
                    ($i + $n) % 11 === 0 => StatusLahan::INAKTIF,
                    ($i + $n) % 7 === 0 => StatusLahan::BELUM_VERIFIKASI,
                    default => StatusLahan::AKTIF,
                };

                $this->lahan[] = Lahan::firstOrCreate(
                    [
                        'nama_lahan' => self::PREFIX_LAHAN.$namaChapter.' '.$n,
                        'user_id' => $petani->id,
                    ],
                    [
                        'kecamatan_id' => $kecamatan->id,
                        'luas_lahan' => $luas,
                        'kapasitas' => (int) round($luas / 2),
                        'status_lahan' => $status,
                    ],
                );
            }

            $i++;
        }
    }

    private function semaiKlasifikasi(): void
    {
        foreach ($this->jenisData() as [$nama, $jalur, $durasi, $pola, $interval, $siklus]) {
            $kategori = $this->pastikanJalur($jalur);

            $this->tanaman[$nama] = JenisTanaman::firstOrCreate(
                ['nama_jenis' => $nama, 'kategori_produk_id' => $kategori->id],
                [
                    'durasi_panen_hari' => $durasi,
                    'pola_panen' => $pola,
                    'interval_panen_hari' => $pola === PolaPanen::PANEN_BERULANG ? $interval : null,
                    'jumlah_interval' => $pola === PolaPanen::PANEN_BERULANG ? $siklus : null,
                ],
            );
        }

        foreach ($this->bibitData() as [$nama, $jalur, $metode]) {
            $kategori = $this->pastikanJalur($jalur);

            $this->bibitJenis[$nama] = JenisBibitPohon::firstOrCreate(
                ['nama_jenis' => $nama, 'kategori_produk_id' => $kategori->id],
                ['metode_perbanyakan' => $metode],
            );
        }
    }

    private function semaiProduksi(): void
    {
        $namaTanaman = array_keys($this->tanaman);
        $i = 0;

        foreach ($this->lahan as $lahan) {
            // Lahan inaktif tidak ditanami — konsisten dengan validasi status lahan.
            if ($lahan->status_lahan === StatusLahan::INAKTIF) {
                continue;
            }

            $jumlah = 1 + ($i % 2);

            for ($n = 0; $n < $jumlah; $n++) {
                $nama = $namaTanaman[($i + $n) % count($namaTanaman)];
                $jenis = $this->tanaman[$nama];
                $band = self::BAND[$i % count(self::BAND)];

                // Kunci stabil tanpa tanggal: tanggal_tanam selalu diturunkan dari
                // hari ini, sehingga db:seed ulang di hari lain harus memperbarui
                // baris yang sama, bukan menumpuk penanaman baru.
                Penanaman::updateOrCreate(
                    [
                        'lahan_id' => $lahan->id,
                        'nama_jenis' => $nama,
                    ],
                    [
                        'jenis_id' => $jenis->id,
                        'tanggal_tanam' => $this->tanggalTanam($jenis, $band, $i + $n),
                        'status' => $this->statusPenanaman($i + $n),
                        'populasi' => $this->variasi($i + $n, 8, 60) * 100,
                    ],
                );
            }

            $i++;
        }

        $this->semaiBibitPohon();
    }

    private function semaiBibitPohon(): void
    {
        $lahanAktif = array_values(array_filter(
            $this->lahan,
            fn (Lahan $l): bool => $l->status_lahan === StatusLahan::AKTIF,
        ));

        $daftarBibit = $this->bibitData();
        $totalBibitEntri = 24;

        for ($idx = 0; $idx < $totalBibitEntri; $idx++) {
            $dataBibit = $daftarBibit[$idx % count($daftarBibit)];
            $nama = $dataBibit[0];
            $lahan = $lahanAktif[($idx * 7) % count($lahanAktif)];

            // Entri pertama wajib memenuhi ekspektasi BibitPohonProgressTest
            // (nama: 'Bibit Jati Umur 6 Bulan', tinggi: 50.0, status: DISETUJUI)
            if ($idx === 0) {
                $status = StatusPenanaman::DISETUJUI;
                $tinggi = 50.0;
                $umur = 6;
                $stok = 500;
            } else {
                $status = match ($idx % 6) {
                    0, 4 => StatusPenanaman::DIAJUKAN,
                    3 => StatusPenanaman::DITOLAK,
                    default => StatusPenanaman::DISETUJUI,
                };
                $tinggi = (float) (25 + $this->variasi($idx, 5, 80));
                $umur = 2 + ($idx % 14);
                $stok = 150 + $this->variasi($idx, 1, 20) * 50;
            }

            $bibit = BibitPohon::firstOrCreate(
                ['lahan_id' => $lahan->id, 'nama_jenis' => $nama],
                [
                    'jenis_id' => $this->bibitJenis[$nama]->id,
                    'status' => $status,
                    'umur_bulan' => $umur,
                    'tinggi_bibit_cm' => $tinggi,
                    'stok_bibit' => $stok,
                ],
            );

            $this->bibit[$bibit->id] = $bibit;
        }
    }

    private function semaiPengajuan(): void
    {
        $foto = $this->fotoData();
        $i = 0;

        foreach (Penanaman::with('lahan')->get() as $penanaman) {
            $petani = $penanaman->lahan?->user_id;
            if ($petani === null) {
                continue;
            }

            $admin = $this->adminUntukLahan($penanaman->lahan_id);
            $status = self::STATUS_PENGAJUAN[$i % count(self::STATUS_PENGAJUAN)];
            $fotoUrl = $foto[$i % count($foto)];

            if (! LaporanPanen::where('penanaman_id', $penanaman->id)->exists()) {
                $pengajuan = Pengajuan::create([
                    'user_id' => $petani,
                    'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
                    'status' => $status,
                    'disetujuiOleh' => $status === StatusPengajuan::DIAJUKAN ? null : $admin?->id,
                    'resolved_at' => $status === StatusPengajuan::DIAJUKAN ? null : Carbon::now()->subDays(1 + ($i % 5)),
                ]);

                LaporanPanen::create([
                    'pengajuan_id' => $pengajuan->id,
                    'penanaman_id' => $penanaman->id,
                    'lahan_id' => $penanaman->lahan_id,
                    'tanggal_laporan' => Carbon::now()->subDays(1 + ($i % 6))->format('Y-m-d'),
                    'jumlah_panen' => $this->variasi($i, 6, 90) * 25,
                    'foto_url' => $fotoUrl,
                    'catatan' => 'Hasil panen '.$penanaman->nama_jenis.' tercatat rapi dan siap didistribusikan.',
                    'sumber_pencatatan' => SumberPencatatan::PETANI,
                ]);
            }

            if ($i % 2 === 0 && ! LaporanTanam::where('penanaman_id', $penanaman->id)->exists()) {
                $pengajuan = Pengajuan::create([
                    'user_id' => $petani,
                    'tipe_pengajuan' => TipePengajuan::LAPORAN_TANAM,
                    'status' => self::STATUS_PENGAJUAN[($i + 1) % count(self::STATUS_PENGAJUAN)],
                    'disetujuiOleh' => $admin?->id,
                    'resolved_at' => Carbon::now()->subDays(2 + ($i % 4)),
                ]);

                LaporanTanam::create([
                    'pengajuan_id' => $pengajuan->id,
                    'penanaman_id' => $penanaman->id,
                    'lahan_id' => $penanaman->lahan_id,
                    'tanggal_laporan' => Carbon::now()->subDays(2 + ($i % 7))->format('Y-m-d'),
                    'foto_url' => $fotoUrl,
                    'catatan' => 'Penyemaian bibit '.$penanaman->nama_jenis.' berjalan normal di lahan mitra.',
                ]);
            }

            if ($i % 5 === 0 && ! $this->sudahAdaPerubahanData($petani)) {
                $pengajuan = Pengajuan::create([
                    'user_id' => $petani,
                    'tipe_pengajuan' => TipePengajuan::PERUBAHAN_DATA,
                    'status' => self::STATUS_PENGAJUAN[($i + 2) % count(self::STATUS_PENGAJUAN)],
                    'disetujuiOleh' => $admin?->id,
                    'resolved_at' => Carbon::now()->subDays(1 + ($i % 3)),
                ]);

                PerubahanData::create([
                    'pengajuan_id' => $pengajuan->id,
                    'data_lama' => ['populasi' => $penanaman->populasi - 200],
                    'data_baru' => [
                        'penanaman_id' => $penanaman->id,
                        'populasi' => $penanaman->populasi,
                    ],
                ]);
            }

            $i++;
        }

        $this->semaiLaporanPanenManualAdmin();
        $this->semaiLaporanBibit();
    }

    private function semaiLaporanPanenManualAdmin(): void
    {
        $foto = $this->fotoData();
        $penanamans = Penanaman::with('lahan.kecamatan')->take(10)->get();
        $i = 0;

        foreach ($penanamans as $penanaman) {
            if (LaporanPanen::where('penanaman_id', $penanaman->id)
                ->where('sumber_pencatatan', SumberPencatatan::ADMIN)
                ->exists()
            ) {
                continue;
            }

            $admin = $this->adminUntukLahan($penanaman->lahan_id)
                ?? User::where('role', 'super_admin')->first();

            LaporanPanen::create([
                'pengajuan_id' => null,
                'penanaman_id' => $penanaman->id,
                'lahan_id' => $penanaman->lahan_id,
                'tanggal_laporan' => Carbon::now()->subDays(2 + ($i % 8))->format('Y-m-d'),
                'jumlah_panen' => $this->variasi($i, 12, 60) * 50,
                'foto_url' => $foto[$i % count($foto)],
                'catatan' => 'Pencatatan panen langsung di lokasi oleh petugas admin wilayah.',
                'sumber_pencatatan' => SumberPencatatan::ADMIN,
                'dicatat_oleh' => $admin?->id,
            ]);

            $i++;
        }
    }

    private function semaiLaporanBibit(): void
    {
        $foto = $this->fotoData();
        $i = 0;

        foreach ($this->bibit as $bibit) {
            if (LaporanBibit::where('bibit_id', $bibit->id)->exists()) {
                continue;
            }

            $lahan = Lahan::find($bibit->lahan_id);

            // Kolom user_id bersifat wajib; lewati bila lahan tak punya petani.
            if ($lahan?->user_id === null) {
                continue;
            }

            $status = self::STATUS_PENGAJUAN[$i % count(self::STATUS_PENGAJUAN)];
            $admin = $this->adminUntukLahan($lahan->id);

            $pengajuan = Pengajuan::create([
                'user_id' => $lahan->user_id,
                'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT,
                'status' => $status,
                'disetujuiOleh' => $status === StatusPengajuan::DIAJUKAN ? null : $admin?->id,
                'resolved_at' => $status === StatusPengajuan::DIAJUKAN ? null : Carbon::now()->subDays(1),
            ]);

            LaporanBibit::create([
                'pengajuan_id' => $pengajuan->id,
                'bibit_id' => $bibit->id,
                'lahan_id' => $bibit->lahan_id,
                'tanggal_laporan' => Carbon::now()->subDays(1 + ($i % 10))->format('Y-m-d'),
                'foto_url' => $foto[$i % count($foto)],
                'catatan' => 'Pertumbuhan '.$bibit->nama_jenis.' mencapai tinggi '.$bibit->tinggi_bibit_cm.' cm.',
            ]);

            $i++;
        }
    }

    private function semaiKatalog(): void
    {
        $semuaKecamatan = array_merge(...array_values($this->kecamatan));
        $jenis = array_merge(array_values($this->tanaman), array_values($this->bibitJenis));
        $i = 0;

        foreach ($jenis as $item) {
            // Tiap jenis produk dipasarkan di 1-2 kecamatan berbeda agar sebaran
            // etalase lintas chapter bervariasi.
            $jumlah = 1 + ($i % 2);

            for ($n = 0; $n < $jumlah; $n++) {
                $kecamatan = $semuaKecamatan[($i * 3 + $n) % count($semuaKecamatan)];
                $harga = 5000.0 + (float) ($this->variasi($i + $n, 2, 20) * 2500);

                ProdukKatalog::updateOrCreate(
                    ['jenis_id' => $item->id, 'kecamatan_id' => $kecamatan->id],
                    [
                        'stok' => $this->variasi($i * 7 + $n, 3, 40) * 50,
                        'harga' => $harga,
                    ],
                );
            }

            $i++;
        }
    }

    private function semaiPesanan(): void
    {
        if (Pesanan::count() > 0) {
            return;
        }

        $katalogList = ProdukKatalog::where('stok', '>', 0)->take(20)->get();
        if ($katalogList->isEmpty()) {
            return;
        }

        $admins = User::whereIn('role', ['super_admin', 'admin_pusat', 'admin_chapter'])->get();
        if ($admins->isEmpty()) {
            return;
        }

        for ($i = 0; $i < 8; $i++) {
            $admin = $admins->get($i % $admins->count());
            if (! $admin) {
                continue;
            }

            $pesanan = Pesanan::create([
                'dibuat_oleh' => $admin->id,
                'total_harga' => 0,
                'created_at' => Carbon::now()->subDays(8 - $i),
                'updated_at' => Carbon::now()->subDays(8 - $i),
            ]);

            $total = 0.0;
            $itemCount = 1 + ($i % 3);

            for ($j = 0; $j < $itemCount; $j++) {
                $katalog = $katalogList->get(($i * 2 + $j) % $katalogList->count());
                if (! $katalog) {
                    continue;
                }

                $jumlah = 5 + ($j * 5);
                $hargaSatuan = $katalog->harga > 0 ? (float) $katalog->harga : 15000.0;
                $subtotal = $jumlah * $hargaSatuan;
                $total += $subtotal;

                DetailPesanan::create([
                    'pesanan_id' => $pesanan->id,
                    'produk_katalog_id' => $katalog->id,
                    'jumlah' => $jumlah,
                    'harga_satuan' => $hargaSatuan,
                    'created_at' => $pesanan->created_at,
                    'updated_at' => $pesanan->updated_at,
                ]);
            }

            $pesanan->update(['total_harga' => $total]);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Utilitas
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Nilai deterministik dalam rentang [$min, $max] berbasis indeks, supaya
     * hasil seeder dapat direproduksi tanpa faker.
     */
    private function variasi(int $i, int $min, int $max): int
    {
        return $min + (($i * 13 + 5) % ($max - $min + 1));
    }

    /**
     * Turunkan tanggal tanam dari spek jenis agar band progres yang dihasilkan
     * konsisten dengan Penanaman::hitungProgress() dan estimasiTanggalPanenBerikutnya().
     */
    private function tanggalTanam(JenisTanaman $jenis, string $band, int $i): string
    {
        $durasi = (int) $jenis->durasi_panen_hari;
        $interval = (int) ($jenis->interval_panen_hari ?? 0);
        $siklus = (int) ($jenis->jumlah_interval ?? 0);
        $berulang = $jenis->pola_panen === PolaPanen::PANEN_BERULANG && $interval > 0 && $siklus > 0;

        $mundur = match ($band) {
            // Tepat di hari panen: progres 100% dan estimasi jatuh tempo.
            'tersedia' => $berulang
                ? $durasi + $interval * $this->variasi($i, 1, $siklus)
                : $durasi + $this->variasi($i, 1, 14),
            // Melampaui batas siklus: progres 100% namun estimasi null.
            'habis' => $berulang ? $durasi + $interval * ($siklus + 1) : $durasi + 30,
            'mendekati' => $durasi - $this->variasi($i, 1, 3),
            'tumbuh' => (int) round($durasi * $this->variasi($i, 22, 78) / 100),
            default => max(1, min($this->variasi($i, 4, 14), (int) floor($durasi * 0.15))),
        };

        return Carbon::now()->subDays(max(1, $mundur))->format('Y-m-d');
    }

    private function statusPenanaman(int $i): StatusPenanaman
    {
        return match ($i % 7) {
            0, 5 => StatusPenanaman::DIAJUKAN,
            3 => StatusPenanaman::DITOLAK,
            default => StatusPenanaman::DISETUJUI,
        };
    }

    /**
     * Pastikan hierarki Bidang > SubBidang > KategoriProduk ada, kembalikan kategori.
     */
    private function pastikanJalur(string $jalur): KategoriProduk
    {
        [$bidang, $subBidang, $kategori] = explode('|', $jalur);

        $modelBidang = Bidang::firstOrCreate(['nama_bidang' => $bidang]);
        $modelSubBidang = SubBidang::firstOrCreate([
            'nama_sub_bidang' => $subBidang,
            'bidang_id' => $modelBidang->id,
        ]);

        return KategoriProduk::firstOrCreate([
            'nama_kategori' => $kategori,
            'sub_bidang_id' => $modelSubBidang->id,
        ]);
    }

    /**
     * Cari admin chapter yang membawahi lahan tertentu, untuk mengisi disetujuiOleh.
     */
    private function adminUntukLahan(string $lahanId): ?User
    {
        $lahan = Lahan::with('kecamatan')->find($lahanId);
        $chapterId = $lahan?->kecamatan?->chapter_pasar_id;

        if ($chapterId === null) {
            return null;
        }

        foreach ($this->chapter as $namaChapter => $chapter) {
            if ($chapter->id === $chapterId) {
                return $this->adminChapter[$namaChapter] ?? null;
            }
        }

        return null;
    }

    private function sudahAdaPerubahanData(string $userId): bool
    {
        return PerubahanData::whereHas(
            'pengajuan',
            fn ($q) => $q->where('user_id', $userId)->where('tipe_pengajuan', TipePengajuan::PERUBAHAN_DATA),
        )->exists();
    }

    private function namaAdminChapter(string $namaChapter): string
    {
        $nama = match ($namaChapter) {
            'Chapter Ajibarang' => 'Bpk. Mulyono',
            'Chapter Wangon' => 'Bpk. Hadi Prasetyo',
            'Chapter Jatilawang' => 'Bpk. Slamet Riyadi',
            'Chapter Banyumas' => 'Bpk. Bambang Sutrisno',
            'Chapter Sumpiuh' => 'Bpk. Sugeng Wibowo',
            'Chapter Sokaraja' => 'Ibu Siti Marfuah',
            'Chapter Wage' => 'Ibu Hendarti',
            'Chapter Sumbang' => 'Bpk. Wahyu Nugroho',
            'Chapter Karanglewas' => 'Bpk. Deden Kurnia',
            'Chapter Cilongok' => 'Bpk. Ahmad Subagyo',
            default => 'Bpk. Koordinator Wilayah',
        };

        return $nama.' (Admin '.str_replace('Chapter ', '', $namaChapter).')';
    }
}
