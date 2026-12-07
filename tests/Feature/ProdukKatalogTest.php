<?php

use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\ProdukKatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('produk katalog dapat dibuat dan berelasi dengan jenis produk dan kecamatan', function () {
    $jenis = JenisProduk::factory()->create(['nama_jenis' => 'Cabai Rawit']);
    $kecamatan = Kecamatan::factory()->create(['nama' => 'Kecamatan Ajibarang']);
    $katalog = ProdukKatalog::factory()->create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 150,
    ]);

    expect($katalog)->toBeInstanceOf(ProdukKatalog::class)
        ->id->not->toBeNull()
        ->stok->toBe(150)
        ->jenisProduk->toBeInstanceOf(JenisProduk::class)
        ->jenisProduk->nama_jenis->toBe('Cabai Rawit')
        ->kecamatan->toBeInstanceOf(Kecamatan::class)
        ->kecamatan->nama->toBe('Kecamatan Ajibarang');

    $this->assertDatabaseHas('produk_katalog', [
        'id' => $katalog->id,
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 150,
    ]);

    expect($jenis->produkKatalog)->toHaveCount(1);
    expect($kecamatan->produkKatalog)->toHaveCount(1);
});
