<?php

use App\Enums\StatusLahan;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('lahan dapat dibuat dengan nama_lahan, kapasitas, dan status_lahan', function () {
    $petani = User::factory()->create(['role' => 'petani']);
    $kecamatan = Kecamatan::factory()->create();

    $lahan = Lahan::factory()->create([
        'nama_lahan' => 'Lahan Subur 1',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 3.5,
        'kapasitas' => 1500,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    expect($lahan)->toBeInstanceOf(Lahan::class)
        ->id->not->toBeNull()
        ->nama_lahan->toBe('Lahan Subur 1')
        ->luas_lahan->toBe(3.5)
        ->kapasitas->toBe(1500)
        ->status_lahan->toBe(StatusLahan::AKTIF)
        ->user->toBeInstanceOf(User::class)
        ->kecamatan->toBeInstanceOf(Kecamatan::class);

    $this->assertDatabaseHas('lahan', [
        'id' => $lahan->id,
        'nama_lahan' => 'Lahan Subur 1',
        'user_id' => $petani->id,
        'luas_lahan' => 3.5,
        'kapasitas' => 1500,
        'status_lahan' => 'aktif',
    ]);
});
