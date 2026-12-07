<?php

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
use App\Models\User;
use Inertia\Testing\AssertableInertia;

test('pengunjung tanpa autentikasi diarahkan ke halaman login saat mengakses data hasil panen', function () {
    $response = $this->get(route('dashboard.hasil-panen'));
    $response->assertRedirect(route('login'));
});

test('super_admin dapat melihat data hasil panen lintas chapter dengan statistik agregat', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $chapterA = ChapterPasar::factory()->create(['nama' => 'Chapter Ajibarang']);
    $kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterA->id]);
    $petaniA = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterA->id]);
    $lahanA = Lahan::factory()->create(['user_id' => $petaniA->id, 'kecamatan_id' => $kecamatanA->id]);
    $jenisTanaman = JenisTanaman::factory()->create(['nama_jenis' => 'Padi Ciherang']);
    $penanamanA = Penanaman::factory()->create([
        'lahan_id' => $lahanA->id,
        'jenis_id' => $jenisTanaman->id,
        'nama_jenis' => 'Padi Ciherang',
    ]);

    $pengajuanA = Pengajuan::factory()->create([
        'user_id' => $petaniA->id,
        'status' => StatusPengajuan::DISETUJUI,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
    ]);

    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanA->id,
        'penanaman_id' => $penanamanA->id,
        'lahan_id' => $lahanA->id,
        'jumlah_panen' => 2000,
        'sumber_pencatatan' => SumberPencatatan::PETANI,
    ]);

    $response = $this->actingAs($superAdmin)->get(route('dashboard.hasil-panen'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/HasilPanenPage')
        ->has('hasilPanen.data', 1)
        ->where('stats.total_panen_kg', 2000)
        ->where('stats.total_panen_ton', 2)
        ->where('stats.total_disetujui', 1)
    );
});

test('admin_chapter hanya dapat melihat data hasil panen dari chapter pasarnya', function () {
    $chapterA = ChapterPasar::factory()->create(['nama' => 'Chapter Ajibarang']);
    $kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterA->id]);
    $adminChapter = User::factory()->create(['role' => 'admin_chapter', 'chapter_pasar_id' => $chapterA->id]);

    $petaniA = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterA->id]);
    $lahanA = Lahan::factory()->create(['user_id' => $petaniA->id, 'kecamatan_id' => $kecamatanA->id]);
    $penanamanA = Penanaman::factory()->create(['lahan_id' => $lahanA->id]);

    $pengajuanA = Pengajuan::factory()->create(['user_id' => $petaniA->id, 'status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanA->id,
        'penanaman_id' => $penanamanA->id,
        'lahan_id' => $lahanA->id,
        'jumlah_panen' => 1500,
    ]);

    // Data di chapter lain B
    $chapterB = ChapterPasar::factory()->create(['nama' => 'Chapter Purwokerto']);
    $kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterB->id]);
    $petaniB = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterB->id]);
    $lahanB = Lahan::factory()->create(['user_id' => $petaniB->id, 'kecamatan_id' => $kecamatanB->id]);
    $penanamanB = Penanaman::factory()->create(['lahan_id' => $lahanB->id]);
    $pengajuanB = Pengajuan::factory()->create(['user_id' => $petaniB->id, 'status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanB->id,
        'penanaman_id' => $penanamanB->id,
        'lahan_id' => $lahanB->id,
        'jumlah_panen' => 3000,
    ]);

    $response = $this->actingAs($adminChapter)->get(route('dashboard.hasil-panen'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/HasilPanenPage')
        ->has('hasilPanen.data', 1)
        ->where('stats.total_panen_kg', 1500)
    );
});

test('petani hanya dapat melihat data hasil panen miliknya sendiri', function () {
    $petani1 = User::factory()->create(['role' => 'petani']);
    $lahan1 = Lahan::factory()->create(['user_id' => $petani1->id]);
    $penanaman1 = Penanaman::factory()->create(['lahan_id' => $lahan1->id]);
    $pengajuan1 = Pengajuan::factory()->create(['user_id' => $petani1->id, 'status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan1->id,
        'penanaman_id' => $penanaman1->id,
        'lahan_id' => $lahan1->id,
        'jumlah_panen' => 800,
    ]);

    $petani2 = User::factory()->create(['role' => 'petani']);
    $lahan2 = Lahan::factory()->create(['user_id' => $petani2->id]);
    $penanaman2 = Penanaman::factory()->create(['lahan_id' => $lahan2->id]);
    $pengajuan2 = Pengajuan::factory()->create(['user_id' => $petani2->id, 'status' => StatusPengajuan::DISETUJUI]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan2->id,
        'penanaman_id' => $penanaman2->id,
        'lahan_id' => $lahan2->id,
        'jumlah_panen' => 1200,
    ]);

    $response = $this->actingAs($petani1)->get(route('dashboard.hasil-panen'));
    $response->assertOk();
    $response->assertInertia(fn (AssertableInertia $page) => $page
        ->component('dashboard/HasilPanenPage')
        ->has('hasilPanen.data', 1)
        ->where('stats.total_panen_kg', 800)
    );
});

test('admin dapat mencatat hasil panen manual dan langsung berstatus disetujui', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $petani = User::factory()->create(['role' => 'petani']);
    $lahan = Lahan::factory()->create(['user_id' => $petani->id]);
    $penanaman = Penanaman::factory()->create(['lahan_id' => $lahan->id]);

    $response = $this->actingAs($adminPusat)->post(route('dashboard.hasil-panen.store'), [
        'petani_id' => $petani->id,
        'lahan_id' => $lahan->id,
        'penanaman_id' => $penanaman->id,
        'tanggal_laporan' => now()->toDateString(),
        'jumlah_panen' => 2500,
        'catatan' => 'Panen raya kualitas premium',
    ]);

    $response->assertRedirect(route('dashboard.hasil-panen'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('laporan_panen', [
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'jumlah_panen' => 2500,
        'sumber_pencatatan' => 'admin',
        'dicatat_oleh' => $adminPusat->id,
    ]);

    $laporan = LaporanPanen::where('penanaman_id', $penanaman->id)->first();
    expect($laporan)->not->toBeNull();
    expect($laporan->pengajuan)->not->toBeNull();
    expect($laporan->pengajuan->status)->toBe(StatusPengajuan::DISETUJUI);
    expect($laporan->pengajuan->disetujuiOleh)->toBe($adminPusat->id);
    expect($laporan->pengajuan->user_id)->toBe($petani->id);
});

test('petani dilarang melakukan input manual hasil panen', function () {
    $petani = User::factory()->create(['role' => 'petani']);
    $lahan = Lahan::factory()->create(['user_id' => $petani->id]);
    $penanaman = Penanaman::factory()->create(['lahan_id' => $lahan->id]);

    $response = $this->actingAs($petani)->post(route('dashboard.hasil-panen.store'), [
        'petani_id' => $petani->id,
        'lahan_id' => $lahan->id,
        'penanaman_id' => $penanaman->id,
        'tanggal_laporan' => now()->toDateString(),
        'jumlah_panen' => 500,
    ]);

    $response->assertForbidden();
});

test('input manual ditolak jika invariant lahan dan penanaman tidak konsisten', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $petani = User::factory()->create(['role' => 'petani']);
    $lahan1 = Lahan::factory()->create(['user_id' => $petani->id]);
    $lahan2 = Lahan::factory()->create(['user_id' => $petani->id]);
    $penanamanDiLahan2 = Penanaman::factory()->create(['lahan_id' => $lahan2->id]);

    // Mengirimkan lahan1 tapi penanamannya milik lahan2
    $response = $this->actingAs($admin)->post(route('dashboard.hasil-panen.store'), [
        'petani_id' => $petani->id,
        'lahan_id' => $lahan1->id,
        'penanaman_id' => $penanamanDiLahan2->id,
        'tanggal_laporan' => now()->toDateString(),
        'jumlah_panen' => 1000,
    ]);

    $response->assertSessionHasErrors('penanaman_id');
});

test('ekspor csv berfungsi dan mengalirkan data sesuai otorisasi', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $petani = User::factory()->create(['role' => 'petani', 'nama' => 'Pak Sukardi']);
    $lahan = Lahan::factory()->create(['user_id' => $petani->id]);
    $penanaman = Penanaman::factory()->create(['lahan_id' => $lahan->id, 'nama_jenis' => 'Beras Pandanwangi']);
    $pengajuan = Pengajuan::factory()->create(['user_id' => $petani->id, 'status' => StatusPengajuan::DISETUJUI]);

    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'jumlah_panen' => 3500,
        'catatan' => '=FORMULA_ATTACK',
    ]);

    $response = $this->actingAs($admin)->get(route('dashboard.hasil-panen.export'));
    $response->assertOk();
    $response->assertHeader('content-type', 'text/csv; charset=UTF-8');

    $content = $response->streamedContent();
    expect($content)->toContain('Pak Sukardi');
    expect($content)->toContain('Beras Pandanwangi');
    expect($content)->toContain('3500');
    // Memastikan proteksi formula injection aktif
    expect($content)->toContain("'=FORMULA_ATTACK");
});
