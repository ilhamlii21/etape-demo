<?php

declare(strict_types=1);

use App\Models\DetailPesanan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('user buatPesanan hanya mengizinkan role admin', function () {
    $superAdmin = User::factory()->make(['role' => 'super_admin']);
    $adminPusat = User::factory()->make(['role' => 'admin_pusat']);
    $adminChapter = User::factory()->make(['role' => 'admin_chapter']);
    $petani = User::factory()->make(['role' => 'petani']);

    expect($superAdmin->buatPesanan())->toBeTrue()
        ->and($adminPusat->buatPesanan())->toBeTrue()
        ->and($adminChapter->buatPesanan())->toBeTrue()
        ->and($petani->buatPesanan())->toBeFalse();
});

test('pesanan dan detail pesanan dapat dibuat dengan relasi yang benar', function () {
    $user = User::factory()->create(['role' => 'admin_chapter']);
    $produk = ProdukKatalog::factory()->create([
        'harga' => 15000.50,
        'stok' => 50,
    ]);

    $pesanan = Pesanan::factory()->create([
        'dibuat_oleh' => $user->id,
        'total_harga' => 45001.50,
    ]);

    $detail = DetailPesanan::factory()->create([
        'pesanan_id' => $pesanan->id,
        'produk_katalog_id' => $produk->id,
        'jumlah' => 3,
        'harga_satuan' => 15000.50,
    ]);

    expect($pesanan->pembuat->id)->toBe($user->id)
        ->and($pesanan->detailPesanan)->toHaveCount(1)
        ->and($pesanan->detailPesanan->first()->id)->toBe($detail->id)
        ->and($detail->pesanan->id)->toBe($pesanan->id)
        ->and($detail->produkKatalog->id)->toBe($produk->id)
        ->and($produk->detailPesanan)->toHaveCount(1)
        ->and($user->pesanan)->toHaveCount(1)
        ->and($pesanan->total_harga)->toBeFloat()
        ->and($detail->harga_satuan)->toBeFloat()
        ->and($produk->harga)->toBeFloat();
});
