<?php

declare(strict_types=1);

use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\JenisBibitPohon;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->chapterA = ChapterPasar::factory()->create(['nama' => 'Chapter A']);
    $this->chapterB = ChapterPasar::factory()->create(['nama' => 'Chapter B']);

    $this->kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterA->id]);
    $this->kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterB->id]);

    $this->petaniA = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);

    $this->petaniB = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapterB->id,
    ]);

    $this->lahanA = Lahan::factory()->create([
        'user_id' => $this->petaniA->id,
        'kecamatan_id' => $this->kecamatanA->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->lahanB = Lahan::factory()->create([
        'user_id' => $this->petaniB->id,
        'kecamatan_id' => $this->kecamatanB->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->jenis = JenisProduk::factory()->create();
    $this->jenisBibit = JenisBibitPohon::factory()->create();
});

test('petani tidak dapat mengupdate penanaman milik petani lain (IDOR)', function () {
    $penanamanB = Penanaman::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Padi B',
        'populasi' => 500,
    ]);

    $response = $this->actingAs($this->petaniA)->put(route('siklus-tanam.update', $penanamanB), [
        'lahan_id' => $this->lahanA->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Padi Bajak',
        'tanggal_tanam' => now()->toDateString(),
        'populasi' => 1000,
    ]);

    $response->assertForbidden();
    expect($penanamanB->fresh()->nama_jenis)->toBe('Padi B');
});

test('petani tidak dapat menghapus penanaman milik petani lain (IDOR)', function () {
    $penanamanB = Penanaman::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Padi B',
    ]);

    $response = $this->actingAs($this->petaniA)->delete(route('siklus-tanam.destroy', $penanamanB));

    $response->assertForbidden();
    $this->assertDatabaseHas('penanaman', ['id' => $penanamanB->id]);
});

test('petani tidak dapat self-approve status penanaman via store', function () {
    $response = $this->actingAs($this->petaniA)->post(route('siklus-tanam.store'), [
        'lahan_id' => $this->lahanA->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Cabai Super',
        'tanggal_tanam' => now()->toDateString(),
        'populasi' => 200,
        'status' => 'disetujui', // Mencoba inject status langsung
    ]);

    $response->assertRedirect();
    $penanaman = Penanaman::where('nama_jenis', 'Cabai Super')->firstOrFail();
    expect($penanaman->status)->toBe(StatusPenanaman::DIAJUKAN);
});

test('penanaman ditolak jika lahan berstatus inaktif', function () {
    $lahanInaktif = Lahan::factory()->create([
        'user_id' => $this->petaniA->id,
        'kecamatan_id' => $this->kecamatanA->id,
        'status_lahan' => StatusLahan::INAKTIF,
    ]);

    $response = $this->actingAs($this->petaniA)->post(route('siklus-tanam.store'), [
        'lahan_id' => $lahanInaktif->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Cabai Inaktif',
        'tanggal_tanam' => now()->toDateString(),
        'populasi' => 200,
    ]);

    $response->assertForbidden();
});

test('petani tidak dapat mengubah atau menghapus bibit pohon milik petani lain (IDOR)', function () {
    $bibitB = BibitPohon::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit B',
    ]);

    $responseUpdate = $this->actingAs($this->petaniA)->put(route('bibit-pohon.update', $bibitB), [
        'lahan_id' => $this->lahanA->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Dibajak',
        'umur_bulan' => 6,
        'tinggi_bibit_cm' => 45,
        'stok_bibit' => 100,
    ]);
    $responseUpdate->assertForbidden();
    expect($bibitB->fresh()->nama_jenis)->toBe('Bibit B');

    $responseDelete = $this->actingAs($this->petaniA)->delete(route('bibit-pohon.destroy', $bibitB));
    $responseDelete->assertForbidden();
    $this->assertDatabaseHas('bibit_pohon', ['id' => $bibitB->id]);
});

test('petani tidak dapat membuat bibit pohon via store secara langsung (report-only)', function () {
    $response = $this->actingAs($this->petaniA)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahanA->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Durian',
        'umur_bulan' => 4,
        'tinggi_bibit_cm' => 30,
        'stok_bibit' => 200,
        'status' => 'disetujui', // Mencoba inject status langsung
    ]);

    $response->assertForbidden();
    $this->assertDatabaseMissing('bibit_pohon', ['nama_jenis' => 'Bibit Durian']);
});

test('bibit pohon ditolak jika jenis produknya bukan tipe bibit pohon', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    // `$this->jenis` dari beforeEach adalah JenisTanaman (type=tanaman).
    $response = $this->actingAs($adminPusat)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahanA->id,
        'jenis_id' => $this->jenis->id,
        'nama_jenis' => 'Bibit Jenis Salah',
        'umur_bulan' => 4,
        'tinggi_bibit_cm' => 30,
        'stok_bibit' => 200,
    ]);

    $response->assertSessionHasErrors('jenis_id');
    $this->assertDatabaseMissing('bibit_pohon', ['nama_jenis' => 'Bibit Jenis Salah']);
});

test('bibit pohon ditolak jika lahan berstatus inaktif', function () {
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);
    $lahanInaktif = Lahan::factory()->create([
        'user_id' => $this->petaniA->id,
        'kecamatan_id' => $this->kecamatanA->id,
        'status_lahan' => StatusLahan::INAKTIF,
    ]);

    $response = $this->actingAs($adminChapter)->post(route('bibit-pohon.store'), [
        'lahan_id' => $lahanInaktif->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Inaktif',
        'umur_bulan' => 4,
        'tinggi_bibit_cm' => 30,
        'stok_bibit' => 200,
    ]);

    $response->assertForbidden();
    $this->assertDatabaseMissing('bibit_pohon', ['nama_jenis' => 'Bibit Inaktif']);
});

test('admin chapter tidak dapat menyetujui pengajuan milik chapter lain', function () {
    $adminChapterA = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);

    $pengajuanB = Pengajuan::factory()->create([
        'user_id' => $this->petaniB->id,
        'tipe_pengajuan' => TipePengajuan::PERUBAHAN_DATA,
        'status' => StatusPengajuan::DIAJUKAN,
    ]);

    $response = $this->actingAs($adminChapterA)->post(route('pengajuan.approve', $pengajuanB));

    $response->assertForbidden();
    expect($pengajuanB->fresh()->status)->toBe(StatusPengajuan::DIAJUKAN);
});

test('admin chapter tidak dapat mengubah atau menghapus petani milik chapter lain', function () {
    $adminChapterA = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);

    $responseUpdate = $this->actingAs($adminChapterA)->put(route('petani.update', $this->petaniB), [
        'nama' => 'Petani Dibajak',
        'email' => $this->petaniB->email,
    ]);
    $responseUpdate->assertForbidden();

    $responseDelete = $this->actingAs($adminChapterA)->delete(route('petani.destroy', $this->petaniB));
    $responseDelete->assertForbidden();
    $this->assertDatabaseHas('user', ['id' => $this->petaniB->id]);
});
