<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
});

test('pengguna terverifikasi dapat mengunggah foto profil', function () {
    $user = User::factory()->create();
    $file = UploadedFile::fake()->image('profil.jpg', 150, 150);

    $response = $this
        ->actingAs($user)
        ->post(route('profile.foto.upload'), [
            'foto' => $file,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->foto_url)->not->toBeNull();
    expect($user->foto_url)->toContain('profil/'.$user->id.'/foto.webp');
    Storage::disk('public')->assertExists('profil/'.$user->id.'/foto.webp');
});

test('pengguna dapat mengganti foto profil lama dengan foto baru', function () {
    $user = User::factory()->create();

    Storage::disk('public')->put('profil/'.$user->id.'/foto-lama.webp', 'old-image');
    $user->update([
        'foto_url' => Storage::disk('public')->url('profil/'.$user->id.'/foto-lama.webp'),
    ]);

    $fileBaru = UploadedFile::fake()->image('profil-baru.png', 200, 200);

    $response = $this
        ->actingAs($user)
        ->post(route('profile.foto.upload'), [
            'foto' => $fileBaru,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    Storage::disk('public')->assertMissing('profil/'.$user->id.'/foto-lama.webp');
    Storage::disk('public')->assertExists('profil/'.$user->id.'/foto.webp');
    expect($user->foto_url)->toContain('profil/'.$user->id.'/foto.webp');
});

test('pengguna dapat menghapus foto profil', function () {
    $user = User::factory()->create();

    Storage::disk('public')->put('profil/'.$user->id.'/foto.webp', 'image-content');
    $user->update([
        'foto_url' => Storage::disk('public')->url('profil/'.$user->id.'/foto.webp'),
    ]);

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.foto.hapus'));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->foto_url)->toBeNull();
    Storage::disk('public')->assertMissing('profil/'.$user->id.'/foto.webp');
});

test('unggah foto gagal bila berkas bukan gambar', function () {
    $user = User::factory()->create();
    $fileBukanGambar = UploadedFile::fake()->create('dokumen.pdf', 500, 'application/pdf');

    $response = $this
        ->actingAs($user)
        ->post(route('profile.foto.upload'), [
            'foto' => $fileBukanGambar,
        ]);

    $response->assertSessionHasErrors('foto');
});

test('unggah foto gagal bila ukuran berkas lebih dari 2MB', function () {
    $user = User::factory()->create();
    $fileBesar = UploadedFile::fake()->image('besar.jpg')->size(2500);

    $response = $this
        ->actingAs($user)
        ->post(route('profile.foto.upload'), [
            'foto' => $fileBesar,
        ]);

    $response->assertSessionHasErrors('foto');
});

test('tamu yang belum terautentikasi tidak dapat mengunggah atau menghapus foto profil', function () {
    $uploadResponse = $this->post(route('profile.foto.upload'), [
        'foto' => UploadedFile::fake()->image('test.jpg'),
    ]);
    $uploadResponse->assertRedirect(route('login'));

    $hapusResponse = $this->delete(route('profile.foto.hapus'));
    $hapusResponse->assertRedirect(route('login'));
});
