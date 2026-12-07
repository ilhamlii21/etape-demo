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
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\ProdukKatalog;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    Cache::flush();
});

test('halaman statistik publik dapat diakses tanpa login dengan periode bawaan', function (): void {
    $this->get('/statistik')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('statistik/index')
            ->has('ringkasan', fn (Assert $ringkasan) => $ringkasan
                ->hasAll([
                    'total_panen_kg',
                    'luas_lahan_aktif_m2',
                    'jumlah_petak_aktif',
                    'total_petani',
                    'jumlah_kecamatan_petani',
                ]))
            ->has('jenisProdukTeratas', fn (Assert $jenis) => $jenis
                ->hasAll(['total_kg', 'lainnya_kg', 'items']))
            ->where('filters.tahun', (int) now()->year)
            ->where('filters.bulan', (int) now()->month)
            ->where('tahunTersedia', [(int) now()->year]));
});

test('rute statistik memakai nama statistik.index', function (): void {
    expect(route('statistik.index', [], false))->toBe('/statistik');
});

test('pengguna yang sudah login di semua peran tetap mendapat 200 tanpa redirect ke dashboard', function (string $role): void {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get('/statistik')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('statistik/index')
            ->where('filters.tahun', (int) now()->year)
            ->where('filters.bulan', (int) now()->month));
})->with([
    'petani' => ['petani'],
    'admin_chapter' => ['admin_chapter'],
    'admin_pusat' => ['admin_pusat'],
    'super_admin' => ['super_admin'],
]);

test('parameter tahun dan bulan sah diteruskan ke filters beserta data panen disetujui', function (): void {
    $tahunLalu = (int) now()->year - 1;

    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
        'luas_lahan' => 2500.0,
        'status_lahan' => StatusLahan::AKTIF,
    ]);
    $jenis = JenisTanaman::factory()->create(['nama_jenis' => 'Padi Ciherang']);
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Padi Ciherang',
    ]);

    // Laporan panen disetujui pada Maret tahun lalu
    $pengajuanDisetujui = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDisetujui->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => sprintf('%d-03-10', $tahunLalu),
        'jumlah_panen' => 1500,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    // Laporan panen diajukan (tidak boleh masuk hitungan)
    $pengajuanDiajukan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DIAJUKAN,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDiajukan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => sprintf('%d-03-15', $tahunLalu),
        'jumlah_panen' => 900,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    // Laporan panen disetujui pada bulan April tahun lalu (masuk total tahunan, bukan top 10 Maret)
    $pengajuanApril = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanApril->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => sprintf('%d-04-05', $tahunLalu),
        'jumlah_panen' => 500,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    $this->get("/statistik?tahun={$tahunLalu}&bulan=3")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('statistik/index')
            ->where('filters.tahun', $tahunLalu)
            ->where('filters.bulan', 3)
            ->where('tahunTersedia', [(int) now()->year, $tahunLalu])
            ->where('ringkasan.total_panen_kg', 2000)
            ->where('ringkasan.luas_lahan_aktif_m2', 2500)
            ->where('ringkasan.jumlah_petak_aktif', 1)
            ->where('ringkasan.total_petani', 1)
            ->where('ringkasan.jumlah_kecamatan_petani', 1)
            ->where('jenisProdukTeratas.total_kg', 1500)
            ->where('jenisProdukTeratas.items.0.nama_jenis', 'Padi Ciherang')
            ->where('jenisProdukTeratas.items.0.total_kg', 1500));
});

test('parameter tidak sah diabaikan dan jatuh ke periode berjalan', function (string $query): void {
    $this->get('/statistik?'.$query)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.tahun', (int) now()->year)
            ->where('filters.bulan', (int) now()->month));
})->with([
    'bulan 13' => ['bulan=13'],
    'bulan 0' => ['bulan=0'],
    'bulan negatif' => ['bulan=-1'],
    'bulan huruf' => ['bulan=abc'],
    'bulan desimal' => ['bulan=3.5'],
    'bulan array' => ['bulan[]=3'],
    'tahun huruf' => ['tahun=abc'],
    'tahun terlalu lama' => ['tahun=1900'],
    'tahun masa depan' => ['tahun=2999'],
    'tahun desimal' => ['tahun=2025.5'],
    'tahun array' => ['tahun[]=2026'],
]);

test('tahun di luar rentang tahunTersedia jatuh ke tahun berjalan', function (): void {
    $tahunSebelumnya = (int) now()->year - 1;

    // Tidak ada laporan panen di tahun sebelumnya, sehingga tahunTersedia hanya [tahunBerjalan]
    $this->get("/statistik?tahun={$tahunSebelumnya}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.tahun', (int) now()->year)
            ->where('tahunTersedia', [(int) now()->year]));
});

test('satu parameter tidak sah tidak membuang parameter lain yang sah', function (): void {
    $tahunLalu = (int) now()->year - 1;

    $lahan = Lahan::factory()->create(['status_lahan' => StatusLahan::AKTIF]);
    $jenis = JenisTanaman::factory()->create();
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
    ]);
    $pengajuan = Pengajuan::factory()->create(['status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => sprintf('%d-06-12', $tahunLalu),
        'jumlah_panen' => 400,
    ]);

    // Tahun sah + bulan tidak sah -> tahun dipertahankan, bulan jatuh ke default
    $this->get("/statistik?tahun={$tahunLalu}&bulan=99")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.tahun', $tahunLalu)
            ->where('filters.bulan', (int) now()->month));

    // Tahun tidak sah + bulan sah -> tahun jatuh ke default, bulan dipertahankan
    $this->get('/statistik?tahun=1900&bulan=3')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.tahun', (int) now()->year)
            ->where('filters.bulan', 3));
});

test('halaman statistik publik tidak membocorkan data sensitif petani atau harga katalog', function (): void {
    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $petani = User::factory()->create([
        'role' => 'petani',
        'nama' => 'RahasiaPetaniSensitif',
        'email' => 'rahasia.petani@example.test',
        'kontak' => '081234567899',
        'chapter_pasar_id' => $chapter->id,
    ]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);
    $jenis = JenisTanaman::factory()->create(['nama_jenis' => 'Cabai Rawit']);
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Cabai Rawit',
    ]);
    $pengajuan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => now()->toDateString(),
        'jumlah_panen' => 750,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 100,
        'harga' => 987654,
    ]);

    $response = $this->get('/statistik')->assertOk();

    $response->assertInertia(function (Assert $page): void {
        $props = $page->toArray()['props'];

        expect(array_keys($props))->not->toContain('petani', 'users', 'harga');
        expect($props['ringkasan'])->toHaveKeys([
            'total_panen_kg',
            'luas_lahan_aktif_m2',
            'jumlah_petak_aktif',
            'total_petani',
            'jumlah_kecamatan_petani',
        ]);
        expect($props['jenisProdukTeratas']['items'][0])->toHaveKeys([
            'peringkat',
            'jenis_id',
            'nama_jenis',
            'total_kg',
            'persen',
        ])->not->toHaveKey('harga');
    });

    $konten = $response->getContent();
    expect($konten)
        ->not->toContain('RahasiaPetaniSensitif')
        ->not->toContain('rahasia.petani@example.test')
        ->not->toContain('081234567899')
        ->not->toContain('987654');
});
