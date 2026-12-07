<?php

use App\Models\ChapterPasar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->artisan('migrate');
});

test('superadmin dapat meregistrasi petani dengan chapter_pasar_id', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $chapter = ChapterPasar::factory()->create();

    $response = $this->actingAs($superAdmin)->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'email' => 'petani@example.com',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);
});

test('adminpusat dapat meregistrasi petani dengan chapter_pasar_id', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $chapter = ChapterPasar::factory()->create();

    $response = $this->actingAs($adminPusat)->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'email' => 'petani@example.com',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);
});

test('adminchapter dapat meregistrasi petani dan otomatis menetapkan chapter milik sendiri', function () {
    $chapter = ChapterPasar::factory()->create();
    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $response = $this->actingAs($adminChapter)->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
        // Tidak mengirim chapter_pasar_id
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'email' => 'petani@example.com',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);
});

test('petani tidak dapat meregistrasi petani lain', function () {
    $petani = User::factory()->create(['role' => 'petani']);

    $response = $this->actingAs($petani)->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertStatus(403);
});

test('superadmin gagal meregistrasi petani jika chapter_pasar_id kosong', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertSessionHasErrors(['chapter_pasar_id']);
});

test('guest tidak dapat meregistrasi petani', function () {
    $response = $this->post(route('petani.register'), [
        'nama' => 'Petani Baru',
        'email' => 'petani@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertRedirect(route('login'));
});

test('admin dapat meregistrasi petani dengan kelompok_tani', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $chapter = ChapterPasar::factory()->create();

    $response = $this->actingAs($adminPusat)->post(route('petani.register'), [
        'nama' => 'Petani Poktan',
        'email' => 'poktan@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
        'chapter_pasar_id' => $chapter->id,
        'kelompok_tani' => 'Tani Makmur',
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'email' => 'poktan@example.com',
        'role' => 'petani',
        'kelompok_tani' => 'Tani Makmur',
    ]);
});

test('admin dapat meregistrasi petani tanpa kelompok_tani dan tersimpan null', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $chapter = ChapterPasar::factory()->create();

    $response = $this->actingAs($adminPusat)->post(route('petani.register'), [
        'nama' => 'Petani Mandiri',
        'email' => 'mandiri@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
        'chapter_pasar_id' => $chapter->id,
        'kelompok_tani' => null,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'email' => 'mandiri@example.com',
        'role' => 'petani',
        'kelompok_tani' => null,
    ]);
});

test('admin dapat memperbarui kelompok_tani petani', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $petani = User::factory()->create([
        'role' => 'petani',
        'kelompok_tani' => 'Poktan Lama',
    ]);

    $response = $this->actingAs($adminPusat)->put(route('petani.update', $petani), [
        'nama' => $petani->nama,
        'email' => $petani->email,
        'kelompok_tani' => 'Poktan Baru',
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('user', [
        'id' => $petani->id,
        'kelompok_tani' => 'Poktan Baru',
    ]);
});

test('halaman dashboard petani menyertakan prop kelompok_tani', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $chapter = ChapterPasar::factory()->create();
    User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
        'kelompok_tani' => 'Tani Berkah',
    ]);

    $response = $this->actingAs($adminPusat)->get(route('dashboard.petani'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/PetaniPage')
        ->has('petanis', fn (Assert $petanis) => $petanis
            ->where('0.kelompok_tani', 'Tani Berkah')
            ->etc()
        )
    );
});
