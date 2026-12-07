<?php

use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use Database\Seeders\AdminDanChapterSeeder;

test('AdminDanChapterSeeder menyemai data resmi CPCL Petani Milenial Ajibarang secara lengkap dan valid', function () {
    $this->seed(AdminDanChapterSeeder::class);

    // 1. Akun admin
    expect(User::where('email', 'admin@etape.com')->where('role', 'super_admin')->exists())->toBeTrue()
        ->and(User::where('email', 'adminpusat@etape.com')->where('role', 'admin_pusat')->exists())->toBeTrue()
        ->and(User::where('email', 'arie@etape.com')->where('role', 'admin_chapter')->exists())->toBeTrue();

    // 2. Chapter dan Kecamatan
    $chapter = ChapterPasar::where('nama', 'Chapter Ajibarang')->firstOrFail();
    $adminChapter = User::where('email', 'arie@etape.com')->firstOrFail();
    expect($adminChapter->chapter_pasar_id)->toBe($chapter->id);

    $kecamatans = Kecamatan::where('chapter_pasar_id', $chapter->id)->get();
    expect($kecamatans)->toHaveCount(4);

    // 3. Jenis Produk Komoditas Baku
    $jenisList = JenisProduk::all();
    expect($jenisList)->toHaveCount(31);

    // 4. Petani Milenial
    $petanis = User::where('chapter_pasar_id', $chapter->id)->where('role', 'petani')->get();
    expect($petanis)->toHaveCount(71);

    // 5. Lahan
    $lahans = Lahan::whereIn('user_id', $petanis->pluck('id'))->get();
    expect($lahans)->toHaveCount(85);
    expect((int) round($lahans->sum('luas_lahan')))->toBe(246350);

    // 6. Penanaman (hanya yang memiliki tanggal_tanam valid)
    $penanamans = Penanaman::whereIn('lahan_id', $lahans->pluck('id'))->get();
    expect($penanamans)->toHaveCount(65);
    expect($penanamans->sum('populasi'))->toBe(196524);
    expect(Penanaman::whereNull('tanggal_tanam')->exists())->toBeFalse();

    // 7. Laporan Panen (hanya yang tanggal_panen <= 2026-11-06)
    expect(LaporanPanen::count())->toBe(27);
    expect(Pengajuan::where('tipe_pengajuan', 'laporan_panen')->count())->toBe(27);
    expect(LaporanPanen::where('tanggal_laporan', '>', '2026-11-06')->exists())->toBeFalse();

    // Jadwal panen masa depan (mis. T026 tgl panen 2026-11-30) tetap ada di Penanaman, tetapi tidak ada di LaporanPanen
    $seeder = new AdminDanChapterSeeder;
    $t026Id = $seeder->deterministikUuid('penanaman', 'T026');
    expect(Penanaman::where('id', $t026Id)->exists())->toBeTrue();
    expect(LaporanPanen::where('penanaman_id', $t026Id)->exists())->toBeFalse();

    // 8. Resolusi Foreign Key
    expect(Lahan::whereNull('kecamatan_id')->orWhereNull('user_id')->exists())->toBeFalse();
    expect(Penanaman::whereNull('lahan_id')->orWhereNull('jenis_id')->exists())->toBeFalse();
});

test('AdminDanChapterSeeder idempoten saat dijalankan berulang kali', function () {
    $this->seed(AdminDanChapterSeeder::class);
    $this->seed(AdminDanChapterSeeder::class);

    $chapter = ChapterPasar::where('nama', 'Chapter Ajibarang')->firstOrFail();
    $kecamatans = Kecamatan::where('chapter_pasar_id', $chapter->id)->get();
    $petanis = User::where('chapter_pasar_id', $chapter->id)->where('role', 'petani')->get();
    $lahans = Lahan::whereIn('user_id', $petanis->pluck('id'))->get();
    $penanamans = Penanaman::whereIn('lahan_id', $lahans->pluck('id'))->get();

    expect($kecamatans)->toHaveCount(4)
        ->and(JenisProduk::count())->toBe(31)
        ->and($petanis)->toHaveCount(71)
        ->and($lahans)->toHaveCount(85)
        ->and($penanamans)->toHaveCount(65)
        ->and((int) round($lahans->sum('luas_lahan')))->toBe(246350)
        ->and($penanamans->sum('populasi'))->toBe(196524)
        ->and(LaporanPanen::count())->toBe(27)
        ->and(Pengajuan::where('tipe_pengajuan', 'laporan_panen')->count())->toBe(27);
});
