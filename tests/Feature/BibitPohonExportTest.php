<?php

declare(strict_types=1);

use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\JenisBibitPohon;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->chapter = ChapterPasar::factory()->create(['nama' => 'Chapter Banyumas']);
    $this->kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapter->id]);

    $this->petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $this->adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $this->adminPusat = User::factory()->create(['role' => 'admin_pusat']);

    $this->lahan = Lahan::factory()->create([
        'user_id' => $this->petani->id,
        'kecamatan_id' => $this->kecamatan->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->jenisBibit = JenisBibitPohon::factory()->create(['nama_jenis' => 'Bibit Alpukat']);
});

test('petani dilarang mengekspor data bibit pohon', function () {
    $response = $this->actingAs($this->petani)->get(route('dashboard.bibit-pohon.export'));

    $response->assertForbidden();
});

test('admin pusat berhasil mengunduh file csv data bibit pohon dan sanitasi formula aktif', function () {
    // Bibit dengan karakter berbahaya formula injection
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => '=SUM(A1:A10)',
        'status' => StatusPenanaman::DISETUJUI,
        'stok_bibit' => 120,
        'tinggi_bibit_cm' => 55.0,
    ]);

    $response = $this->actingAs($this->adminPusat)->get(route('dashboard.bibit-pohon.export'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

    // Periksa output CSV
    $content = $response->streamedContent();

    expect($content)->toContain('"Nama Bibit Pohon"')
        ->and($content)->toContain("'=SUM(A1:A10)");
});

test('admin chapter hanya mengekspor data bibit pohon di chapternya', function () {
    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter Luar']);
    $kecamatanLain = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterLain->id]);
    $petaniLain = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapterLain->id]);
    $lahanLain = Lahan::factory()->create([
        'user_id' => $petaniLain->id,
        'kecamatan_id' => $kecamatanLain->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    // Bibit di chapter internal
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahan->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Internal Chapter',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    // Bibit di luar chapter
    BibitPohon::factory()->create([
        'lahan_id' => $lahanLain->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Eksternal Chapter',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    $response = $this->actingAs($this->adminChapter)->get(route('dashboard.bibit-pohon.export'));

    $response->assertOk();
    $content = $response->streamedContent();

    expect($content)->toContain('Bibit Internal Chapter')
        ->and($content)->not->toContain('Bibit Eksternal Chapter');
});
