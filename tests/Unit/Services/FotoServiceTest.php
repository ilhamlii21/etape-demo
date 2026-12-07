<?php

declare(strict_types=1);

use App\Services\FotoService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

uses(TestCase::class);

beforeEach(function () {
    Storage::fake('public');
    $this->fotoService = new FotoService;
});

test('simpan mengonversi gambar dan menyimpannya sebagai file webp di storage public', function () {
    $file = UploadedFile::fake()->image('avatar.jpg', 120, 120);

    $url = $this->fotoService->simpan($file, 'profil/user-uuid-1', 'foto');

    Storage::disk('public')->assertExists('profil/user-uuid-1/foto.webp');
    expect($url)->toContain('profil/user-uuid-1/foto.webp');
});

test('ganti menghapus file lama dan menyimpan file baru', function () {
    Storage::disk('public')->put('profil/user-uuid-1/foto-lama.webp', 'old-content');
    $urlLama = Storage::disk('public')->url('profil/user-uuid-1/foto-lama.webp');

    $fileBaru = UploadedFile::fake()->image('avatar-baru.png', 100, 100);
    $urlBaru = $this->fotoService->ganti($fileBaru, 'profil/user-uuid-1', 'foto', $urlLama);

    Storage::disk('public')->assertMissing('profil/user-uuid-1/foto-lama.webp');
    Storage::disk('public')->assertExists('profil/user-uuid-1/foto.webp');
    expect($urlBaru)->toContain('profil/user-uuid-1/foto.webp');
});

test('hapus menghapus file dari storage public berdasarkan url publik', function () {
    Storage::disk('public')->put('profil/user-uuid-1/foto.webp', 'binary-content');
    $url = Storage::disk('public')->url('profil/user-uuid-1/foto.webp');

    $this->fotoService->hapus($url);

    Storage::disk('public')->assertMissing('profil/user-uuid-1/foto.webp');
});

test('hapus dapat menghapus file dari storage public dengan path relatif storage', function () {
    Storage::disk('public')->put('profil/user-uuid-1/foto.webp', 'binary-content');

    $this->fotoService->hapus('/storage/profil/user-uuid-1/foto.webp');

    Storage::disk('public')->assertMissing('profil/user-uuid-1/foto.webp');
});

test('hapus mengabaikan url null atau kosong tanpa menimbulkan galat', function () {
    $this->fotoService->hapus(null);
    $this->fotoService->hapus('');

    expect(true)->toBeTrue();
});
