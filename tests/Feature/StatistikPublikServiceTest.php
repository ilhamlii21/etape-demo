<?php

declare(strict_types=1);

use App\Enums\StatusLahan;
use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use App\Enums\TipePengajuan;
use App\Models\ChapterPasar;
use App\Models\JenisTanaman;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanBibit;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use App\Services\StatistikPublikService;
use Database\Seeders\AdminDanChapterSeeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

beforeEach(function (): void {
    Cache::flush();
});

test('1. status pengajuan dan isolasi bibit hanya menghitung laporan panen disetujui', function (): void {
    $service = app(StatistikPublikService::class);

    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);
    $jenis = JenisTanaman::factory()->create(['nama_jenis' => 'Kopi Robusta']);
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Kopi Robusta',
    ]);

    // Laporan panen disetujui (1000 kg)
    $pengajuanDisetujui = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDisetujui->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-05-10',
        'jumlah_panen' => 1000,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    // Laporan panen diajukan (belum disetujui, 500 kg)
    $pengajuanDiajukan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DIAJUKAN,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDiajukan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-05-12',
        'jumlah_panen' => 500,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    // Laporan panen ditolak (700 kg)
    $pengajuanDitolak = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DITOLAK,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDitolak->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-05-15',
        'jumlah_panen' => 700,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    // Laporan bibit disetujui (tidak boleh masuk hitungan panen)
    $pengajuanBibit = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT,
    ]);
    LaporanBibit::factory()->create([
        'pengajuan_id' => $pengajuanBibit->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-05-01',
    ]);

    $ringkasan = $service->ringkasan(2026);
    expect($ringkasan['total_panen_kg'])->toBe(1000);

    $teratas = $service->jenisProdukTeratas(2026, 5);
    expect($teratas['total_kg'])->toBe(1000)
        ->and($teratas['items'])->toHaveCount(1)
        ->and($teratas['items'][0]['total_kg'])->toBe(1000);

    $tahun = $service->tahunTersedia();
    expect($tahun)->toBe([(int) now()->year]);
});

test('2. filter rentang tahun dan bulan mengisolasi data laporan di luar periode', function (): void {
    $service = app(StatistikPublikService::class);

    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);
    $jenis = JenisTanaman::factory()->create();
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
    ]);

    $buatPanen = function (string $tanggal, int $kg) use ($penanaman, $lahan): void {
        $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
        LaporanPanen::factory()->create([
            'pengajuan_id' => $pengajuan->id,
            'penanaman_id' => $penanaman->id,
            'lahan_id' => $lahan->id,
            'tanggal_laporan' => $tanggal,
            'jumlah_panen' => $kg,
        ]);
    };

    $buatPanen('2025-11-30', 1200);
    $buatPanen('2026-01-01', 500);
    $buatPanen('2026-03-15', 2000);
    $buatPanen('2026-03-31', 1000);
    $buatPanen('2026-04-01', 4000);
    $buatPanen('2026-12-31', 800);
    $buatPanen('2027-01-01', 5000);

    expect($service->ringkasan(2026)['total_panen_kg'])->toBe(8300)
        ->and($service->ringkasan(2025)['total_panen_kg'])->toBe(1200)
        ->and($service->ringkasan(2027)['total_panen_kg'])->toBe(5000)
        ->and($service->jenisProdukTeratas(2026, 3)['total_kg'])->toBe(3000)
        ->and($service->jenisProdukTeratas(2026, 4)['total_kg'])->toBe(4000)
        ->and($service->jenisProdukTeratas(2026, 12)['total_kg'])->toBe(800)
        ->and($service->jenisProdukTeratas(2026, 5)['total_kg'])->toBe(0);
});

test('3. status lahan aktif dan kecamatan petani dihitung sesuai definisi spesifikasi', function (): void {
    $service = app(StatistikPublikService::class);

    $chapter = ChapterPasar::factory()->create();
    $kec1 = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $kec2 = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $kec3 = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $kecAdmin = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);

    $petani1 = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $petani2 = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $admin = User::factory()->create(['role' => 'admin_chapter', 'chapter_pasar_id' => $chapter->id]);
    User::factory()->create(['role' => 'super_admin']);

    // Petani 1: Lahan aktif di kec1 (1000 m2)
    Lahan::factory()->create([
        'user_id' => $petani1->id,
        'kecamatan_id' => $kec1->id,
        'luas_lahan' => 1000.0,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    // Petani 1: Lahan non-aktif di kec2 (500 m2)
    Lahan::factory()->create([
        'user_id' => $petani1->id,
        'kecamatan_id' => $kec2->id,
        'luas_lahan' => 500.0,
        'status_lahan' => StatusLahan::INAKTIF,
    ]);

    // Petani 1: Lahan aktif kedua di kec1 (1500 m2)
    Lahan::factory()->create([
        'user_id' => $petani1->id,
        'kecamatan_id' => $kec1->id,
        'luas_lahan' => 1500.0,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    // Petani 2: Lahan aktif di kec3 (2000 m2)
    Lahan::factory()->create([
        'user_id' => $petani2->id,
        'kecamatan_id' => $kec3->id,
        'luas_lahan' => 2000.0,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    // User admin: Lahan aktif di kecAdmin (4000 m2)
    Lahan::factory()->create([
        'user_id' => $admin->id,
        'kecamatan_id' => $kecAdmin->id,
        'luas_lahan' => 4000.0,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $ringkasan = $service->ringkasan(2026);

    // Total petani hanya menghitung role = 'petani'
    expect($ringkasan['total_petani'])->toBe(2);

    // Luas lahan aktif: 1000 + 1500 + 2000 + 4000 = 8500 m2 (semua lahan aktif)
    expect($ringkasan['luas_lahan_aktif_m2'])->toBe(8500.0)
        ->and($ringkasan['jumlah_petak_aktif'])->toBe(4);

    // Jumlah kecamatan petani: kec1, kec2, kec3 = 3 kecamatan milik petani (kecAdmin milik admin tidak masuk)
    expect($ringkasan['jumlah_kecamatan_petani'])->toBe(3);
});

test('4. top 10 jenis produk dibatasi tepat 10 dengan urutan menurun dan tie breaker deterministik', function (): void {
    $service = app(StatistikPublikService::class);

    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);

    // Siapkan jenis komoditas dengan nama alfabetis dan UUID untuk menguji tie-breaker total_kg, nama_jenis, dan jenis_id
    $jenisUuidA = '11111111-1111-1111-1111-111111111111';
    $jenisUuidB = '22222222-2222-2222-2222-222222222222';

    $daftarKomoditas = [
        ['id' => null, 'nama' => 'Alpukat', 'kg' => 100],
        ['id' => null, 'nama' => 'Bayam', 'kg' => 300],
        ['id' => null, 'nama' => 'Cabai Rawit', 'kg' => 300], // seri kg dengan Bayam -> Bayam harus lebih dulu dari Cabai Rawit
        ['id' => $jenisUuidB, 'nama' => 'Kedelai', 'kg' => 250], // seri kg & nama dengan Kedelai A -> jenis_id A (111...) harus lebih dulu dari B (222...)
        ['id' => $jenisUuidA, 'nama' => 'Kedelai', 'kg' => 250],
        ['id' => null, 'nama' => 'Durian', 'kg' => 1200],
        ['id' => null, 'nama' => 'Edamame', 'kg' => 800],
        ['id' => null, 'nama' => 'Gambas', 'kg' => 700],
        ['id' => null, 'nama' => 'Jagung', 'kg' => 600],
        ['id' => null, 'nama' => 'Kangkung', 'kg' => 500],
        ['id' => null, 'nama' => 'Melon', 'kg' => 400],
        ['id' => null, 'nama' => 'Semangka', 'kg' => 200], // peringkat 11 (tidak masuk top 10)
        ['id' => null, 'nama' => 'Tomat', 'kg' => 50],     // peringkat 12 (tidak masuk top 10)
    ];

    foreach ($daftarKomoditas as $item) {
        $attrs = ['nama_jenis' => $item['nama']];
        if ($item['id'] !== null) {
            $attrs['id'] = $item['id'];
        }
        $jenis = JenisTanaman::factory()->create($attrs);
        $penanaman = Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $jenis->id,
            'nama_jenis' => $item['nama'],
        ]);
        $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
        LaporanPanen::factory()->create([
            'pengajuan_id' => $pengajuan->id,
            'penanaman_id' => $penanaman->id,
            'lahan_id' => $lahan->id,
            'tanggal_laporan' => '2026-06-15',
            'jumlah_panen' => $item['kg'],
        ]);
    }

    $hasil = $service->jenisProdukTeratas(2026, 6);

    expect($hasil['items'])->toHaveCount(10)
        ->and($hasil['items'][0]['nama_jenis'])->toBe('Durian')
        ->and($hasil['items'][0]['peringkat'])->toBe(1)
        ->and($hasil['items'][0]['total_kg'])->toBe(1200)
        ->and($hasil['items'][1]['nama_jenis'])->toBe('Edamame')
        ->and($hasil['items'][1]['peringkat'])->toBe(2)
        ->and($hasil['items'][5]['nama_jenis'])->toBe('Melon')
        ->and($hasil['items'][5]['peringkat'])->toBe(6)
        ->and($hasil['items'][5]['total_kg'])->toBe(400)
        // Seri 300 kg antara Bayam dan Cabai Rawit: Bayam alfabetis lebih kecil (menaik)
        ->and($hasil['items'][6]['nama_jenis'])->toBe('Bayam')
        ->and($hasil['items'][6]['peringkat'])->toBe(7)
        ->and($hasil['items'][6]['total_kg'])->toBe(300)
        ->and($hasil['items'][7]['nama_jenis'])->toBe('Cabai Rawit')
        ->and($hasil['items'][7]['peringkat'])->toBe(8)
        ->and($hasil['items'][7]['total_kg'])->toBe(300)
        // Seri 250 kg & nama 'Kedelai': UUID '1111...' lebih dulu dari '2222...'
        ->and($hasil['items'][8]['nama_jenis'])->toBe('Kedelai')
        ->and($hasil['items'][8]['jenis_id'])->toBe($jenisUuidA)
        ->and($hasil['items'][8]['peringkat'])->toBe(9)
        ->and($hasil['items'][8]['total_kg'])->toBe(250)
        ->and($hasil['items'][9]['nama_jenis'])->toBe('Kedelai')
        ->and($hasil['items'][9]['jenis_id'])->toBe($jenisUuidB)
        ->and($hasil['items'][9]['peringkat'])->toBe(10)
        ->and($hasil['items'][9]['total_kg'])->toBe(250);
});

test('5. perhitungan lainnya_kg dan persen akurat pada jenis produk lebih dari 10 dan kurang dari sama dengan 10', function (): void {
    $service = app(StatistikPublikService::class);
    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);

    // Kasus A: Lebih dari 10 komoditas (11 komoditas)
    for ($i = 1; $i <= 11; $i++) {
        $jenis = JenisTanaman::factory()->create(['nama_jenis' => sprintf('Komoditas %02d', $i)]);
        $penanaman = Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $jenis->id,
            'nama_jenis' => sprintf('Komoditas %02d', $i),
        ]);
        $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
        // 10 item pertama masing-masing 100 kg = 1000 kg, item ke-11 50 kg -> total 1050 kg
        $kg = $i <= 10 ? 100 : 50;
        LaporanPanen::factory()->create([
            'pengajuan_id' => $pengajuan->id,
            'penanaman_id' => $penanaman->id,
            'lahan_id' => $lahan->id,
            'tanggal_laporan' => '2026-07-10',
            'jumlah_panen' => $kg,
        ]);
    }

    $hasilA = $service->jenisProdukTeratas(2026, 7);
    expect($hasilA['total_kg'])->toBe(1050)
        ->and($hasilA['lainnya_kg'])->toBe(50)
        ->and($hasilA['items'])->toHaveCount(10)
        // Persentase dibulatkan 1 desimal: round((100 / 1050) * 100, 1) = 9.5
        ->and($hasilA['items'][0]['persen'])->toBe(9.5);

    // Kasus B: Kurang dari atau sama dengan 10 komoditas (2 komoditas)
    for ($i = 1; $i <= 2; $i++) {
        $jenis = JenisTanaman::factory()->create(['nama_jenis' => sprintf('Produk Sedikit %d', $i)]);
        $penanaman = Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $jenis->id,
            'nama_jenis' => sprintf('Produk Sedikit %d', $i),
        ]);
        $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
        LaporanPanen::factory()->create([
            'pengajuan_id' => $pengajuan->id,
            'penanaman_id' => $penanaman->id,
            'lahan_id' => $lahan->id,
            'tanggal_laporan' => '2026-08-10',
            'jumlah_panen' => 300,
        ]);
    }

    $hasilB = $service->jenisProdukTeratas(2026, 8);
    expect($hasilB['total_kg'])->toBe(600)
        ->and($hasilB['lainnya_kg'])->toBe(0)
        ->and($hasilB['items'])->toHaveCount(2)
        ->and($hasilB['items'][0]['persen'])->toBe(50.0)
        ->and($hasilB['items'][1]['persen'])->toBe(50.0);
});

test('6. bulan tanpa data mengembalikan struktur kosong tanpa galat pembagian nol', function (): void {
    $service = app(StatistikPublikService::class);

    $hasil = $service->jenisProdukTeratas(2026, 11);

    expect($hasil)->toBe([
        'total_kg' => 0,
        'lainnya_kg' => 0,
        'items' => [],
    ]);
});

test('7. dua jenis produk berbeda dengan nama_jenis sama tetap dipisahkan secara independen', function (): void {
    $service = app(StatistikPublikService::class);
    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);

    $jenis1 = JenisTanaman::factory()->create(['nama_jenis' => 'Buncis']);
    $jenis2 = JenisTanaman::factory()->create(['nama_jenis' => 'Buncis']);

    $penanaman1 = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis1->id,
        'nama_jenis' => 'Buncis',
    ]);
    $penanaman2 = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis2->id,
        'nama_jenis' => 'Buncis',
    ]);

    $pengajuan1 = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan1->id,
        'penanaman_id' => $penanaman1->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-05',
        'jumlah_panen' => 500,
    ]);

    $pengajuan2 = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan2->id,
        'penanaman_id' => $penanaman2->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-08',
        'jumlah_panen' => 300,
    ]);

    $hasil = $service->jenisProdukTeratas(2026, 9);

    expect($hasil['total_kg'])->toBe(800)
        ->and($hasil['items'])->toHaveCount(2)
        ->and($hasil['items'][0]['jenis_id'])->toBe((string) $jenis1->id)
        ->and($hasil['items'][0]['total_kg'])->toBe(500)
        ->and($hasil['items'][1]['jenis_id'])->toBe((string) $jenis2->id)
        ->and($hasil['items'][1]['total_kg'])->toBe(300);
});

test('8. nama jenis produk diambil dari master jenis_produk bukan denormalisasi penanaman', function (): void {
    $service = app(StatistikPublikService::class);
    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);

    $masterJenis = JenisTanaman::factory()->create(['nama_jenis' => 'Cabai Rawit Master']);
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $masterJenis->id,
        'nama_jenis' => 'Nama Denormalisasi Usang',
    ]);

    $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-10-10',
        'jumlah_panen' => 750,
    ]);

    $hasil = $service->jenisProdukTeratas(2026, 10);

    expect($hasil['items'])->toHaveCount(1)
        ->and($hasil['items'][0]['nama_jenis'])->toBe('Cabai Rawit Master')
        ->and($hasil['items'][0]['nama_jenis'])->not->toBe('Nama Denormalisasi Usang');
});

test('9. tahunTersedia mengembalikan rentang menurun dan mengabaikan data non-disetujui di masa lampau', function (): void {
    $service = app(StatistikPublikService::class);
    $tahunBerjalan = (int) now()->year;

    // Saat tidak ada laporan disetujui sama sekali
    expect($service->tahunTersedia())->toBe([$tahunBerjalan]);

    // Tambah laporan berstatus DIAJUKAN dan DITOLAK di tahun 2020 (harus diabaikan)
    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);
    $jenis = JenisTanaman::factory()->create();
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
    ]);

    $pengajuan2020Diajukan = Pengajuan::factory()->create(['status' => StatusPengajuan::DIAJUKAN]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan2020Diajukan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2020-03-01',
        'jumlah_panen' => 200,
    ]);

    Cache::flush();
    expect($service->tahunTersedia())->toBe([$tahunBerjalan]);

    // Tambah laporan DISETUJUI tertua di tahun 2024
    $pengajuan2024 = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan2024->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2024-05-15',
        'jumlah_panen' => 800,
    ]);

    Cache::flush();
    $ekspektasiRentang = range($tahunBerjalan, 2024);
    expect($service->tahunTersedia())->toBe($ekspektasiRentang);
});

test('10. kecocokan metrik agregat persis dengan data seeder AdminDanChapterSeeder', function (): void {
    /** @var TestCase $this */
    $this->seed(AdminDanChapterSeeder::class);

    $service = app(StatistikPublikService::class);

    // Verifikasi ringkasan 2026: 71 petani, 85 petak aktif, 246350.0 m2, 4 kecamatan, 34645 Kg panen 2026
    $ringkasan = $service->ringkasan(2026);
    expect($ringkasan['total_petani'])->toBe(71)
        ->and($ringkasan['jumlah_petak_aktif'])->toBe(85)
        ->and($ringkasan['luas_lahan_aktif_m2'])->toBe(246350.0)
        ->and($ringkasan['jumlah_kecamatan_petani'])->toBe(4)
        ->and($ringkasan['total_panen_kg'])->toBe(34645);

    // Verifikasi tahun tersedia dari seeder
    $tahunTersedia = $service->tahunTersedia();
    expect($tahunTersedia)->toContain(2026);

    // Verifikasi jenis produk teratas September 2026 (termasuk realisasi T011 tanggal 2026-09-30 = 2000 Kg)
    $teratasSept = $service->jenisProdukTeratas(2026, 9);
    expect($teratasSept['total_kg'])->toBe(16945)
        ->and($teratasSept['lainnya_kg'])->toBe(0)
        ->and($teratasSept['items'])->toHaveCount(8)
        ->and($teratasSept['items'][0]['nama_jenis'])->toBe('Sawi Pakcoy')
        ->and($teratasSept['items'][0]['total_kg'])->toBe(4800)
        ->and($teratasSept['items'][0]['persen'])->toBe(28.3)
        ->and($teratasSept['items'][1]['nama_jenis'])->toBe('Timun Hijau')
        ->and($teratasSept['items'][1]['total_kg'])->toBe(3150)
        ->and($teratasSept['items'][1]['persen'])->toBe(18.6);

    // Verifikasi jenis produk teratas Oktober 2026
    $teratasOkt = $service->jenisProdukTeratas(2026, 10);
    expect($teratasOkt['total_kg'])->toBe(14200)
        ->and($teratasOkt['lainnya_kg'])->toBe(0)
        ->and($teratasOkt['items'])->toHaveCount(9)
        ->and($teratasOkt['items'][0]['nama_jenis'])->toBe('Tomat')
        ->and($teratasOkt['items'][0]['total_kg'])->toBe(5000)
        ->and($teratasOkt['items'][0]['persen'])->toBe(35.2)
        ->and($teratasOkt['items'][1]['nama_jenis'])->toBe('Cabai Merah Keriting (CMK)')
        ->and($teratasOkt['items'][1]['total_kg'])->toBe(2200)
        ->and($teratasOkt['items'][1]['persen'])->toBe(15.5);
});

test('11. bebas masalah N+1 dan efisiensi caching cold cache versus warm cache', function (): void {
    $service = app(StatistikPublikService::class);
    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);

    // Buat 15 jenis komoditas berbeda agar menguji kueri banyak entitas
    for ($i = 1; $i <= 15; $i++) {
        $jenis = JenisTanaman::factory()->create(['nama_jenis' => "Komoditas Skala {$i}"]);
        $penanaman = Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $jenis->id,
            'nama_jenis' => "Komoditas Skala {$i}",
        ]);
        $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
        LaporanPanen::factory()->create([
            'pengajuan_id' => $pengajuan->id,
            'penanaman_id' => $penanaman->id,
            'lahan_id' => $lahan->id,
            'tanggal_laporan' => '2026-04-12',
            'jumlah_panen' => 100 * $i,
        ]);
    }

    // 1. Uji Cold Cache: Maksimal 7 kueri konstan (ringkasan: 4 kueri, jenisProdukTeratas: 2 kueri, tahunTersedia: 1 kueri)
    Cache::flush();
    DB::flushQueryLog();
    DB::enableQueryLog();

    $service->ringkasan(2026);
    $service->jenisProdukTeratas(2026, 4);
    $service->tahunTersedia();

    $kueriCold = DB::getQueryLog();
    expect(count($kueriCold))->toBeLessThanOrEqual(7);

    // 2. Uji Warm Cache: Tepat 0 kueri basis data
    DB::flushQueryLog();

    $service->ringkasan(2026);
    $service->jenisProdukTeratas(2026, 4);
    $service->tahunTersedia();

    $kueriWarm = DB::getQueryLog();
    expect(count($kueriWarm))->toBe(0);
});

test('12. validasi input bulan tidak sah melempar InvalidArgumentException', function (): void {
    $service = app(StatistikPublikService::class);

    expect(fn () => $service->jenisProdukTeratas(2026, 0))
        ->toThrow(InvalidArgumentException::class, 'Bulan harus bernilai antara 1 sampai 12.')
        ->and(fn () => $service->jenisProdukTeratas(2026, 13))
        ->toThrow(InvalidArgumentException::class, 'Bulan harus bernilai antara 1 sampai 12.')
        ->and(fn () => $service->jenisProdukTeratas(2026, -5))
        ->toThrow(InvalidArgumentException::class, 'Bulan harus bernilai antara 1 sampai 12.');
});
