<?php

use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\SubBidang;
use App\Models\User;

beforeEach(function () {
    $this->chapter = ChapterPasar::factory()->create();
    $this->kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapter->id]);

    $this->bidang = Bidang::factory()->create();
    $this->subBidang = SubBidang::factory()->create(['bidang_id' => $this->bidang->id]);
    $this->kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $this->subBidang->id]);
    $this->jenisProduk = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
        'durasi_panen_hari' => 90,
    ]);

    $this->petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $this->chapter->id]);
    $this->lahan = Lahan::factory()->create([
        'user_id' => $this->petani->id,
        'kecamatan_id' => $this->kecamatan->id,
    ]);
});

test('petani dapat menginput penanaman baru pada lahannya', function () {
    $response = $this->actingAs($this->petani)->post(route('siklus-tanam.store'), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisProduk->id,
        'nama_jenis' => 'Jagung Manis Super',
        'tanggal_tanam' => now()->subDays(30)->toDateString(),
        'populasi' => 500,
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('penanaman', [
        'nama_jenis' => 'Jagung Manis Super',
        'populasi' => 500,
    ]);
});

test('petani dapat mengajukan perubahan data penanaman dan disetujui admin chapter', function () {
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisProduk->id,
        'nama_jenis' => 'Jagung Lama',
        'populasi' => 100,
    ]);

    $response = $this->actingAs($this->petani)->post(route('pengajuan.perubahan-data'), [
        'penanaman_id' => $penanaman->id,
        'data_baru' => [
            'nama_jenis' => 'Jagung Baru Revisi',
            'populasi' => 200,
        ],
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('pengajuan', [
        'user_id' => $this->petani->id,
        'tipe_pengajuan' => 'perubahan_data',
        'status' => 'diajukan',
    ]);

    $pengajuan = Pengajuan::latest()->first();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    $approveResponse = $this->actingAs($adminChapter)->post(route('pengajuan.approve', $pengajuan));
    $approveResponse->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => 'disetujui',
    ]);
    $this->assertDatabaseHas('penanaman', [
        'id' => $penanaman->id,
        'nama_jenis' => 'Jagung Baru Revisi',
        'populasi' => 200,
    ]);
});

test('petani dapat mengajukan laporan panen', function () {
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisProduk->id,
    ]);

    $response = $this->actingAs($this->petani)->post(route('pengajuan.laporan-panen'), [
        'penanaman_id' => $penanaman->id,
        'jumlah_panen' => 150,
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('pengajuan', [
        'user_id' => $this->petani->id,
        'tipe_pengajuan' => 'laporan_panen',
        'status' => 'diajukan',
    ]);
    $this->assertDatabaseHas('laporan_panen', [
        'penanaman_id' => $penanaman->id,
        'jumlah_panen' => 150,
    ]);
});

test('admin chapter dapat menolak pengajuan perubahan data dan data penanaman tidak berubah', function () {
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisProduk->id,
        'nama_jenis' => 'Jagung Asli',
        'populasi' => 100,
    ]);

    $this->actingAs($this->petani)->post(route('pengajuan.perubahan-data'), [
        'penanaman_id' => $penanaman->id,
        'data_baru' => [
            'nama_jenis' => 'Jagung Palsu',
            'populasi' => 999,
        ],
    ]);

    $pengajuan = Pengajuan::latest()->first();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    $rejectResponse = $this->actingAs($adminChapter)->post(route('pengajuan.reject', $pengajuan));
    $rejectResponse->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => 'ditolak',
        'disetujuiOleh' => $adminChapter->id,
    ]);
    $this->assertDatabaseHas('penanaman', [
        'id' => $penanaman->id,
        'nama_jenis' => 'Jagung Asli',
        'populasi' => 100,
    ]);
});

test('admin chapter dapat menyetujui pengajuan laporan panen', function () {
    $penanaman = Penanaman::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisProduk->id,
    ]);

    $this->actingAs($this->petani)->post(route('pengajuan.laporan-panen'), [
        'penanaman_id' => $penanaman->id,
        'jumlah_panen' => 200,
    ]);

    $pengajuan = Pengajuan::latest()->first();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    $approveResponse = $this->actingAs($adminChapter)->post(route('pengajuan.approve', $pengajuan));
    $approveResponse->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => 'disetujui',
        'disetujuiOleh' => $adminChapter->id,
    ]);
});

test('sigaokmas redirect dapat diakses', function () {
    $response = $this->actingAs($this->petani)->get(route('sigaokmas'));
    $response->assertRedirect('https://sigaokmas.banyumaskab.go.id');
});
