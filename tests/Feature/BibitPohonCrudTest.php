<?php

declare(strict_types=1);

use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\JenisBibitPohon;
use App\Models\JenisTanaman;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->chapter = ChapterPasar::factory()->create(['nama' => 'Chapter Bibit CRUD']);
    $this->kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapter->id]);

    $this->petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $this->adminPusat = User::factory()->create(['role' => 'admin_pusat']);

    $this->lahan = Lahan::factory()->create([
        'user_id' => $this->petani->id,
        'kecamatan_id' => $this->kecamatan->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->jenisBibit = JenisBibitPohon::factory()->create(['nama_jenis' => 'Durian Bawor']);
});

test('admin pusat menyimpan bibit pohon dengan status disetujui', function () {
    $response = $this->actingAs($this->adminPusat)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Durian Bawor',
        'umur_bulan' => 6,
        'tinggi_bibit_cm' => 45.5,
        'stok_bibit' => 300,
    ]);

    $response->assertRedirect();

    $bibit = BibitPohon::where('nama_jenis', 'Bibit Durian Bawor')->firstOrFail();
    expect($bibit->status)->toBe(StatusPenanaman::DISETUJUI)
        ->and((float) $bibit->tinggi_bibit_cm)->toBe(45.5)
        ->and($bibit->stok_bibit)->toBe(300);
});

test('stok bibit negatif ditolak validasi', function () {
    $response = $this->actingAs($this->adminPusat)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Stok Negatif',
        'umur_bulan' => 6,
        'tinggi_bibit_cm' => 45,
        'stok_bibit' => -1,
    ]);

    $response->assertSessionHasErrors('stok_bibit');
    $this->assertDatabaseMissing('bibit_pohon', ['nama_jenis' => 'Bibit Stok Negatif']);
});

test('jenis produk bertipe tanaman ditolak sebagai jenis bibit pohon', function () {
    $jenisTanaman = JenisTanaman::factory()->create();

    $response = $this->actingAs($this->adminPusat)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $jenisTanaman->id,
        'nama_jenis' => 'Bibit Tipe Salah',
        'umur_bulan' => 6,
        'tinggi_bibit_cm' => 45,
        'stok_bibit' => 10,
    ]);

    $response->assertSessionHasErrors('jenis_id');
    $this->assertDatabaseMissing('bibit_pohon', ['nama_jenis' => 'Bibit Tipe Salah']);
});

test('admin pusat memperbarui tinggi dan stok bibit pohon', function () {
    $bibit = BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Sebelum Ubah',
        'umur_bulan' => 3,
        'tinggi_bibit_cm' => 20,
        'stok_bibit' => 100,
    ]);

    $response = $this->actingAs($this->adminPusat)->put(route('bibit-pohon.update', $bibit), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Sesudah Ubah',
        'umur_bulan' => 9,
        'tinggi_bibit_cm' => 80,
        'stok_bibit' => 250,
    ]);

    $response->assertRedirect();

    $bibit->refresh();
    expect($bibit->nama_jenis)->toBe('Bibit Sesudah Ubah')
        ->and($bibit->umur_bulan)->toBe(9)
        ->and((float) $bibit->tinggi_bibit_cm)->toBe(80.0)
        ->and($bibit->stok_bibit)->toBe(250);
});

test('admin pusat menghapus bibit pohon', function () {
    $bibit = BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
    ]);

    $response = $this->actingAs($this->adminPusat)->delete(route('bibit-pohon.destroy', $bibit));

    $response->assertRedirect();
    $this->assertDatabaseMissing('bibit_pohon', ['id' => $bibit->id]);
});

test('super admin menghapus bibit pohon', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $bibit = BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
    ]);

    $response = $this->actingAs($superAdmin)->delete(route('bibit-pohon.destroy', $bibit));

    $response->assertRedirect();
    $this->assertDatabaseMissing('bibit_pohon', ['id' => $bibit->id]);
});

test('admin chapter dilarang menghapus bibit pohon', function () {
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $bibit = BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
    ]);

    $response = $this->actingAs($adminChapter)->delete(route('bibit-pohon.destroy', $bibit));

    $response->assertForbidden();
    $this->assertDatabaseHas('bibit_pohon', ['id' => $bibit->id]);
});

test('admin chapter dilarang menambah atau mengubah bibit pohon di luar chapternya', function () {
    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter Sebelah']);
    $kecamatanLain = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterLain->id]);
    $petaniLain = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterLain->id]);
    $lahanLain = Lahan::factory()->create([
        'user_id' => $petaniLain->id,
        'kecamatan_id' => $kecamatanLain->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    // Store ke lahan chapter lain
    $responseStore = $this->actingAs($adminChapter)->post(route('bibit-pohon.store'), [
        'lahan_id' => $lahanLain->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Lintas Chapter',
        'umur_bulan' => 6,
        'tinggi_bibit_cm' => 45,
        'stok_bibit' => 100,
    ]);
    $responseStore->assertForbidden();

    // Update bibit di chapter lain
    $bibitLain = BibitPohon::factory()->create([
        'lahan_id' => $lahanLain->id,
        'jenis_id' => $this->jenisBibit->id,
    ]);

    $responseUpdate = $this->actingAs($adminChapter)->put(route('bibit-pohon.update', $bibitLain), [
        'lahan_id' => $lahanLain->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Diubah Lintas Chapter',
        'umur_bulan' => 7,
        'tinggi_bibit_cm' => 50,
        'stok_bibit' => 100,
    ]);
    $responseUpdate->assertForbidden();
});

test('petani dilarang menambah mengubah atau menghapus bibit pohon secara langsung', function () {
    // 1. Dilarang store
    $responseStore = $this->actingAs($this->petani)->post(route('bibit-pohon.store'), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Petani Ditolak',
        'umur_bulan' => 2,
        'tinggi_bibit_cm' => 15,
        'stok_bibit' => 50,
    ]);
    $responseStore->assertForbidden();

    $bibit = BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
    ]);

    // 2. Dilarang update
    $responseUpdate = $this->actingAs($this->petani)->put(route('bibit-pohon.update', $bibit), [
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Update Petani Ditolak',
        'umur_bulan' => 3,
        'tinggi_bibit_cm' => 20,
        'stok_bibit' => 50,
    ]);
    $responseUpdate->assertForbidden();

    // 3. Dilarang destroy
    $responseDelete = $this->actingAs($this->petani)->delete(route('bibit-pohon.destroy', $bibit));
    $responseDelete->assertForbidden();
});
