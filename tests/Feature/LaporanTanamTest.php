<?php

use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanTanam;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\SubBidang;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('laporan tanam dapat dibuat dan berelasi dengan lahan dan penanaman', function () {
    $laporan = LaporanTanam::factory()->create([
        'tanggal_laporan' => '2026-08-24',
        'foto_url' => 'https://example.com/foto.jpg',
        'catatan' => 'Tanaman tumbuh subur.',
    ]);

    expect($laporan)->toBeInstanceOf(LaporanTanam::class)
        ->id->not->toBeNull()
        ->foto_url->toBe('https://example.com/foto.jpg')
        ->catatan->toBe('Tanaman tumbuh subur.')
        ->tanggal_laporan->format('Y-m-d')->toBe('2026-08-24')
        ->lahan->toBeInstanceOf(Lahan::class)
        ->penanaman->toBeInstanceOf(Penanaman::class);

    $this->assertDatabaseHas('laporan_tanam', [
        'id' => $laporan->id,
        'lahan_id' => $laporan->lahan_id,
        'penanaman_id' => $laporan->penanaman_id,
        'foto_url' => 'https://example.com/foto.jpg',
        'catatan' => 'Tanaman tumbuh subur.',
    ]);

    // Test reverse relations
    expect($laporan->lahan->laporanTanam)->toHaveCount(1)
        ->and($laporan->penanaman->laporanTanam)->toHaveCount(1);
});

test('petani dapat mengajukan laporan tanam dan diverifikasi admin', function () {
    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $bidang = Bidang::factory()->create();
    $subBidang = SubBidang::factory()->create(['bidang_id' => $bidang->id]);
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenisProduk = JenisProduk::factory()->create(['kategori_produk_id' => $kategori->id]);

    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
    ]);

    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenisProduk->id,
    ]);

    $response = $this->actingAs($petani)->post(route('pengajuan.laporan-tanam'), [
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-08-25',
        'foto_url' => 'https://example.com/tanam.jpg',
        'catatan' => 'Bibit unggul telah ditanam merata.',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('pengajuan', [
        'user_id' => $petani->id,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_TANAM->value,
        'status' => StatusPengajuan::DIAJUKAN->value,
    ]);
    $this->assertDatabaseHas('laporan_tanam', [
        'penanaman_id' => $penanaman->id,
        'lahan_id' => $lahan->id,
        'foto_url' => 'https://example.com/tanam.jpg',
        'catatan' => 'Bibit unggul telah ditanam merata.',
    ]);

    $pengajuan = Pengajuan::where('tipe_pengajuan', TipePengajuan::LAPORAN_TANAM)->latest()->first();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $approveResponse = $this->actingAs($adminChapter)->post(route('pengajuan.approve', $pengajuan));
    $approveResponse->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => StatusPengajuan::DISETUJUI->value,
        'disetujuiOleh' => $adminChapter->id,
    ]);
});

test('petani dapat mengajukan laporan tanam dengan memilih jenis produk dan durasi panen diambil otomatis', function () {
    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $bidang = Bidang::factory()->create();
    $subBidang = SubBidang::factory()->create(['bidang_id' => $bidang->id]);
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenisProduk = JenisProduk::factory()->create([
        'kategori_produk_id' => $kategori->id,
        'nama_jenis' => 'Cabai Rawit Merah',
        'durasi_panen_hari' => 85,
    ]);

    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
    ]);

    $response = $this->actingAs($petani)->post(route('pengajuan.laporan-tanam'), [
        'jenis_id' => $jenisProduk->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-08',
        'populasi' => 1500,
        'foto_url' => 'https://example.com/cabai-tanam.jpg',
        'catatan' => 'Penanaman bibit cabai rawit unggul di lahan 1.',
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('penanaman', [
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenisProduk->id,
        'nama_jenis' => 'Cabai Rawit Merah',
        'populasi' => 1500,
        'status' => StatusPenanaman::DIAJUKAN->value,
    ]);

    $createdPenanaman = Penanaman::where('jenis_id', $jenisProduk->id)->latest()->first();
    expect($createdPenanaman)->not->toBeNull();
    expect($createdPenanaman->durasi_panen)->toBe(85);

    $this->assertDatabaseHas('pengajuan', [
        'user_id' => $petani->id,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_TANAM->value,
        'status' => StatusPengajuan::DIAJUKAN->value,
    ]);

    $this->assertDatabaseHas('laporan_tanam', [
        'penanaman_id' => $createdPenanaman->id,
        'lahan_id' => $lahan->id,
        'foto_url' => 'https://example.com/cabai-tanam.jpg',
    ]);

    $pengajuan = Pengajuan::where('tipe_pengajuan', TipePengajuan::LAPORAN_TANAM)->latest()->first();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $approveResponse = $this->actingAs($adminChapter)->post(route('pengajuan.approve', $pengajuan));
    $approveResponse->assertRedirect();

    $this->assertDatabaseHas('penanaman', [
        'id' => $createdPenanaman->id,
        'status' => StatusPenanaman::DISETUJUI->value,
    ]);
});
