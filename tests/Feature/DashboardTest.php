<?php

use App\Enums\PolaPanen;
use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\PerubahanData;
use App\Models\User;
use Illuminate\Support\Facades\File;
use Inertia\Testing\AssertableInertia;

test('pengunjung tanpa autentikasi diarahkan ke halaman login', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('pengguna terautentikasi dengan role super_admin diarahkan ke dashboard yang sesuai', function () {
    $user = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/SuperAdminDashboard'));
});

test('pengguna terautentikasi dengan role admin_pusat diarahkan ke dashboard yang sesuai', function () {
    $user = User::factory()->create(['role' => 'admin_pusat']);
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/AdminPusatDashboard')
        ->has('stats')
        ->has('products')
        ->has('notifications')
        ->has('master', fn (AssertableInertia $master) => $master
            ->has('chapters')
            ->has('kecamatans')
            ->has('lahans')
            ->has('jenisProduks')
            ->has('kategoriProduks')
            ->has('bidangs')
            ->has('subBidangs')
            ->has('petanis')
            ->has('bibitPohons')
            ->missing('admins')
        )
    );
});

test('pengguna terautentikasi dengan role admin_pusat dapat mengakses subhalaman wilayah dan data produk', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $this->actingAs($adminPusat);

    $this->get(route('dashboard.chapter-pasar'))->assertOk();
    $this->get(route('dashboard.kecamatan'))->assertOk();
    $this->get(route('jenis-produk.index'))->assertOk();
    $this->get(route('dashboard.lahan'))->assertOk();
    $this->get(route('dashboard.petani'))->assertOk();
    $this->get(route('dashboard.pelaporan'))->assertOk();
});

test('pengguna terautentikasi dengan role admin_pusat ditolak saat mengakses manajemen admin', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $this->actingAs($adminPusat);

    $this->get(route('dashboard.admin'))->assertForbidden();
});

test('pengguna terautentikasi dengan role admin_chapter diarahkan ke dashboard yang sesuai', function () {
    $user = User::factory()->create(['role' => 'admin_chapter']);
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/AdminChapterDashboard'));
});

test('pengguna terautentikasi dengan role admin_chapter dapat mengakses subhalaman lahan, petani, dan pelaporan', function () {
    $adminChapter = User::factory()->create(['role' => 'admin_chapter']);
    $this->actingAs($adminChapter);

    $this->get(route('dashboard.lahan'))->assertOk();
    $this->get(route('dashboard.petani'))->assertOk();
    $this->get(route('dashboard.pelaporan'))->assertOk();
    $this->get(route('dashboard.siklus-tanam'))->assertOk();
});

test('admin chapter hanya melihat data lahan, petani, dan pelaporan di chapternya sendiri', function () {
    $chapterA = ChapterPasar::create(['nama' => 'Chapter Banyumas Barat']);
    $chapterB = ChapterPasar::create(['nama' => 'Chapter Banyumas Timur']);

    $kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterA->id]);
    $kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterB->id]);

    $petaniA = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterA->id]);
    $petaniB = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterB->id]);

    $lahanA = Lahan::factory()->create(['kecamatan_id' => $kecamatanA->id, 'user_id' => $petaniA->id]);
    $lahanB = Lahan::factory()->create(['kecamatan_id' => $kecamatanB->id, 'user_id' => $petaniB->id]);

    $pengajuanA = Pengajuan::factory()->create(['user_id' => $petaniA->id, 'status' => StatusPengajuan::DIAJUKAN]);
    $pengajuanB = Pengajuan::factory()->create(['user_id' => $petaniB->id, 'status' => StatusPengajuan::DIAJUKAN]);

    $adminChapterA = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapterA->id,
    ]);

    $this->actingAs($adminChapterA);

    // 1. Data Lahan dibatasi ke Chapter A
    $this->get(route('dashboard.lahan'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard/LahanPage')
            ->has('lahans', 1)
            ->where('lahans.0.id', $lahanA->id)
        );

    // 2. Data Petani dibatasi ke Chapter A
    $this->get(route('dashboard.petani'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard/PetaniPage')
            ->has('petanis', 1)
            ->where('petanis.0.id', $petaniA->id)
        );

    // 3. Pusat Pelaporan dibatasi ke Chapter A
    $this->get(route('dashboard.pelaporan'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard/PusatPelaporanPage')
            ->has('pengajuan', 1)
            ->where('pengajuan.0.id', $pengajuanA->id)
        );
});

test('pengguna terautentikasi dengan role admin_chapter ditolak saat mengakses subhalaman wilayah, data produk, dan admin', function () {
    $adminChapter = User::factory()->create(['role' => 'admin_chapter']);
    $this->actingAs($adminChapter);

    $this->get(route('dashboard.chapter-pasar'))->assertForbidden();
    $this->get(route('dashboard.kecamatan'))->assertForbidden();
    $this->get(route('jenis-produk.index'))->assertForbidden();
    $this->get(route('dashboard.admin'))->assertForbidden();
});

test('pengguna terautentikasi dengan role petani diarahkan ke dashboard yang sesuai', function () {
    $user = User::factory()->create(['role' => 'petani']);
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/PetaniDashboard'));
});

test('petani dengan pengajuan perubahan data dapat mengakses dashboard tanpa galat relasi', function () {
    $user = User::factory()->create(['role' => 'petani']);
    $pengajuan = Pengajuan::create([
        'user_id' => $user->id,
        'tipe_pengajuan' => TipePengajuan::PERUBAHAN_DATA,
        'status' => StatusPengajuan::DIAJUKAN,
    ]);
    PerubahanData::create([
        'pengajuan_id' => $pengajuan->id,
        'data_lama' => ['populasi' => 100],
        'data_baru' => ['populasi' => 150],
    ]);

    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/PetaniDashboard'));
});

test('dashboard petani memuat relasi verifikator pengajuan dan lahan miliknya', function () {
    $admin = User::factory()->create(['role' => 'admin_pusat']);
    $petani = User::factory()->create(['role' => 'petani']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Test']);
    $kecamatan = Kecamatan::create(['nama' => 'Kecamatan Test', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::create([
        'nama_lahan' => 'Lahan Petani Subur',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 1500,
        'kapasitas' => 800,
        'status_lahan' => 'aktif',
    ]);

    $pengajuan = Pengajuan::create([
        'user_id' => $petani->id,
        'disetujuiOleh' => $admin->id,
        'tipe_pengajuan' => TipePengajuan::PERUBAHAN_DATA,
        'status' => StatusPengajuan::DISETUJUI,
        'resolved_at' => now(),
    ]);
    PerubahanData::create([
        'pengajuan_id' => $pengajuan->id,
        'data_lama' => ['populasi' => 100],
        'data_baru' => ['populasi' => 120],
    ]);

    $this->actingAs($petani);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/PetaniDashboard')
        ->has('lahans', 1)
        ->where('lahans.0.id', $lahan->id)
        ->has('pengajuan', 1)
        ->where('pengajuan.0.disetujui_oleh.id', $admin->id)
    );
});

test('pengguna terautentikasi dengan role tidak dikenal mendapat akses ditolak', function () {
    $user = User::factory()->create(['role' => 'petani']);
    $user->role = 'role_asing';
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertForbidden();
});

test('halaman chapter pasar dapat dirender dengan chapter kosong tanpa kecamatan dan admin', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Kosong']);
    $this->actingAs($superAdmin);

    $response = $this->get(route('dashboard.chapter-pasar'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/ChapterPasarPage')
        ->has('chapters', 1)
        ->where('chapters.0.id', $chapter->id)
        ->where('chapters.0.total_kecamatan', 0)
        ->where('chapters.0.admin_penanggung_jawab', null)
        ->where('chapters.0.status_label', 'Normal')
    );
});

test('halaman chapter pasar hanya menghitung stok dari laporan panen yang disetujui', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Banyumas Barat']);
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::factory()->create([
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
    ]);
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    // Laporan panen dengan pengajuan disetujui (2000 Kg = 2.0 Ton)
    $pengajuanDisetujui = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDisetujui->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'jumlah_panen' => 2000,
    ]);

    // Laporan panen dengan pengajuan masih diajukan (3000 Kg - tidak boleh dihitung ke stok siap panen)
    $pengajuanDiajukan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DIAJUKAN,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDiajukan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'jumlah_panen' => 3000,
    ]);

    $this->actingAs($superAdmin);

    $response = $this->get(route('dashboard.chapter-pasar'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/ChapterPasarPage')
        ->where('chapters.0.id', $chapter->id)
        ->where('chapters.0.total_stok_ton', fn ($val) => (float) $val === 2.0)
        ->where('chapters.0.pending_count', 1)
        ->where('chapters.0.status_label', '1 Perlu Verifikasi')
    );
});

test('halaman kecamatan memuat metrik lahan, status verifikasi, dan luas produktif', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Banyumas Selatan']);
    $kecamatan = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Jatilawang',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);

    // Lahan aktif (produktif)
    Lahan::factory()->create([
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 1500,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    // Lahan belum verifikasi
    Lahan::factory()->create([
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 500,
        'status_lahan' => StatusLahan::BELUM_VERIFIKASI,
    ]);

    $this->actingAs($superAdmin);

    $response = $this->get(route('dashboard.kecamatan'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/KecamatanPage')
        ->has('kecamatans', 1)
        ->where('kecamatans.0.id', $kecamatan->id)
        ->where('kecamatans.0.total_lahan', 2)
        ->where('kecamatans.0.total_petani', 1)
        ->where('kecamatans.0.pending_count', 1)
        ->where('kecamatans.0.total_luas_lahan', fn ($val) => (float) $val === 2000.0)
        ->where('kecamatans.0.total_luas_produktif', fn ($val) => (float) $val === 1500.0)
        ->where('kecamatans.0.status_label', '1 Belum Verifikasi')
        ->has('stats')
        ->where('stats.total_kecamatans', 1)
        ->where('stats.total_lahan', 2)
        ->where('stats.total_pendings', 1)
    );
});

test('halaman lahan memuat kode stabil, info kelompok tani, status idle, dan stats agregat', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Banyumas']);
    $kecamatan = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Ajibarang',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
        'kelompok_tani' => 'Subur Makmur',
    ]);

    $lahan = Lahan::factory()->create([
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'nama_lahan' => 'Petak Timur',
        'luas_lahan' => 3000,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->actingAs($superAdmin);

    $response = $this->get(route('dashboard.lahan'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/LahanPage')
        ->has('lahans', 1)
        ->where('lahans.0.id', $lahan->id)
        ->where('lahans.0.kode', 'L-AJI-001')
        ->where('lahans.0.nama_lahan', 'Petak Timur')
        ->where('lahans.0.user.kelompok_tani', 'Subur Makmur')
        ->where('lahans.0.is_idle', true)
        ->has('stats')
        ->where('stats.total_lahan', 1)
        ->where('stats.total_luas_produktif', fn ($val) => (float) $val === 3000.0)
    );
});

test('setiap target Inertia::render memiliki berkas halaman React yang cocok', function () {
    $targets = [];

    foreach (File::allFiles(app_path()) as $file) {
        if ($file->getExtension() !== 'php') {
            continue;
        }

        preg_match_all(
            "/Inertia::render\(\s*'([^']+)'/",
            $file->getContents(),
            $matches,
        );

        foreach ($matches[1] as $target) {
            $targets[$target] = $file->getRelativePathname();
        }
    }

    expect($targets)->not->toBeEmpty();

    // View Fortify untuk registrasi tetap terdaftar di service provider walau
    // fitur `registration` dimatikan di config/fortify.php, sehingga rutenya
    // tidak pernah ada. Bukan gap halaman.
    $targetsTidakTerpakai = ['auth/register'];

    $missing = [];

    foreach ($targets as $target => $source) {
        if (in_array($target, $targetsTidakTerpakai, true)) {
            continue;
        }

        // app.blade.php menyuntikkan path page per halaman ke @vite, jadi nama
        // komponen Inertia harus persis sama dengan path fisik berkasnya.
        if (! File::exists(resource_path("js/pages/{$target}.tsx"))) {
            $missing[] = "{$target} (dari {$source})";
        }
    }

    expect($missing)->toBe([]);
});

test('halaman resource klasifikasi dan siklus tanam dapat dirender', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($superAdmin);

    $this->get(route('bidang.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('bidang/index'));

    $this->get(route('sub-bidang.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('sub-bidang/index'));

    $this->get(route('kategori-produk.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('kategori-produk/index'));

    $this->get(route('jenis-produk.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/JenisProdukPage'));

    $this->get(route('dashboard.siklus-tanam'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('dashboard/SiklusTanamPage'));
});

test('halaman siklus tanam tidak lagi mengirim bibit pohon dan dialihkan jika seksi bibit', function () {
    $chapter = ChapterPasar::create(['nama' => 'Chapter Bibit']);
    $kecamatan = Kecamatan::create([
        'nama' => 'Kecamatan Bibit',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $lahanSaya = Lahan::create([
        'nama_lahan' => 'Lahan Bibit Saya',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 1000,
        'kapasitas' => 500,
        'status_lahan' => 'aktif',
    ]);

    BibitPohon::factory()->create([
        'lahan_id' => $lahanSaya->id,
        'nama_jenis' => 'Bibit Milik Saya',
        'status' => StatusPenanaman::DISETUJUI,
        'tinggi_bibit_cm' => 40,
        'stok_bibit' => 300,
    ]);

    $this->actingAs($petani);

    // Halaman siklus-tanam murni untuk penanaman/tanaman, tanpa properti bibit
    $this->get(route('dashboard.siklus-tanam'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard/SiklusTanamPage')
            ->has('produk')
            ->missing('bibitPohons')
            ->missing('statsBibit')
        );

    // Parameter mundur seksi=bibit dialihkan ke dashboard.bibit-pohon
    $this->get(route('dashboard.siklus-tanam', ['seksi' => 'bibit']))
        ->assertRedirect(route('dashboard.bibit-pohon'));
});

test('jadwal panen mendatang hanya memuat panen dalam horizon 14 hari', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Horizon']);
    $kecamatan = Kecamatan::create([
        'nama' => 'Kecamatan Horizon',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $lahan = Lahan::create([
        'nama_lahan' => 'Lahan Horizon',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 5000,
        'kapasitas' => 2500,
        'status_lahan' => 'aktif',
    ]);
    $kategori = KategoriProduk::factory()->create();
    $jenis = JenisTanaman::factory()->create([
        'kategori_produk_id' => $kategori->id,
        'nama_jenis' => 'Jenis Produk Horizon',
        'durasi_panen_hari' => 60,
        'pola_panen' => PolaPanen::SEKALI_PANEN,
    ]);

    // Dua penanaman identik kecuali jarak panennya: satu di dalam horizon
    // (H+13) dan satu di luarnya (H+16). Keduanya belum 100%, jadi bila filter
    // horizon longgar, keduanya akan lolos dan H+16 ikut muncul.
    foreach ([13 => 47, 16 => 44] as $sisaHari => $umur) {
        Penanaman::create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $jenis->id,
            'nama_jenis' => 'Jenis Produk Horizon H+'.$sisaHari,
            'tanggal_tanam' => now()->subDays($umur)->format('Y-m-d'),
            'status' => 'disetujui',
            'populasi' => 1000,
        ]);
    }

    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(function (AssertableInertia $page) {
            /** @var array<int, array{jenis: string, hari_lagi: int}> $horizon */
            $horizon = $page->toArray()['props']['upcomingHarvests'];
            $jenisList = array_column($horizon, 'jenis');

            expect($jenisList)->toContain('Jenis Produk Horizon H+13')
                ->and($jenisList)->not->toContain('Jenis Produk Horizon H+16');

            foreach ($horizon as $item) {
                expect($item['hari_lagi'])->toBeLessThanOrEqual(14);
            }
        });
});
