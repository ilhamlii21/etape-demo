<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;

beforeEach(function () {
    Route::get('/test-role', function () {
        return 'Sukses';
    })->middleware('role:admin_pusat,admin_chapter');
});

test('pengguna tanpa login ditolak', function () {
    $response = $this->get('/test-role');
    $response->assertForbidden();
});

test('pengguna dengan role yang salah ditolak', function () {
    $user = User::factory()->create(['role' => 'petani']);
    $this->actingAs($user);

    $response = $this->get('/test-role');
    $response->assertForbidden();
});

test('pengguna dengan role yang benar diizinkan', function () {
    $user = User::factory()->create(['role' => 'admin_pusat']);
    $this->actingAs($user);

    $response = $this->get('/test-role');
    $response->assertOk();
    $response->assertSee('Sukses');
});
