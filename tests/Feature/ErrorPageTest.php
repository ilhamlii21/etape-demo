<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('halaman yang tidak ditemukan menampilkan komponen error 404', function () {
    $response = $this->get('/halaman-acak-yang-tidak-ada');

    $response->assertStatus(404);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('error-404')
        ->where('status', 404)
    );
});

test('pengguna terautentikasi diarahkan ke halaman error 404 ketika rute tidak ada', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/dashboard/halaman-yang-pasti-tidak-ada');

    $response->assertStatus(404);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('error-404')
        ->where('status', 404)
    );
});

test('permintaan json pada rute yang tidak ditemukan mengembalikan respon json 404', function () {
    $response = $this->getJson('/api/endpoint-tidak-ada');

    $response->assertStatus(404);
    $response->assertHeader('content-type', 'application/json');
});
