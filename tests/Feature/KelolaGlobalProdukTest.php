<?php

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Enums\StatusPenanaman;
use App\Models\Bidang;
use App\Models\JenisBibitPohon;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Penanaman;
use App\Models\ProdukKatalog;
use App\Models\SubBidang;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('super admin dan admin pusat dapat mengelola bidang, sub bidang, kategori produk, dan jenis produk', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('bidang.store'), [
        'nama_bidang' => 'Pertanian',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('bidang', ['nama_bidang' => 'Pertanian']);

    $bidang = Bidang::where('nama_bidang', 'Pertanian')->first();

    $response = $this->actingAs($superAdmin)->post(route('sub-bidang.store'), [
        'bidang_id' => $bidang->id,
        'nama_sub_bidang' => 'Hortikultura',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('sub_bidang', ['nama_sub_bidang' => 'Hortikultura']);

    $subBidang = SubBidang::where('nama_sub_bidang', 'Hortikultura')->first();

    $response = $this->actingAs($superAdmin)->post(route('kategori-produk.store'), [
        'sub_bidang_id' => $subBidang->id,
        'nama_kategori' => 'Buah',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('kategori_produk', ['nama_kategori' => 'Buah']);

    $kategori = KategoriProduk::where('nama_kategori', 'Buah')->first();

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'tanaman',
        'kategori_produk_id' => $kategori->id,
        'nama_jenis' => 'Semangka',
        'durasi_panen_hari' => 80,
        'pola_panen' => 'sekali_panen',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('jenis_produk', [
        'nama_jenis' => 'Semangka',
        'durasi_panen_hari' => 80,
        'type' => 'tanaman',
    ]);
});

test('super admin dapat memperbarui dan menghapus bidang', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $bidang = Bidang::factory()->create(['nama_bidang' => 'Perkebunan']);

    $response = $this->actingAs($superAdmin)->put(route('bidang.update', $bidang), [
        'nama_bidang' => 'Perkebunan Besar',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('bidang', ['id' => $bidang->id, 'nama_bidang' => 'Perkebunan Besar']);

    $response = $this->actingAs($superAdmin)->delete(route('bidang.destroy', $bidang));
    $response->assertRedirect();
    $this->assertDatabaseMissing('bidang', ['id' => $bidang->id]);
});

test('super admin dapat memperbarui dan menghapus sub bidang', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $bidang = Bidang::factory()->create();
    $subBidang = SubBidang::factory()->create(['bidang_id' => $bidang->id, 'nama_sub_bidang' => 'Lama']);

    $response = $this->actingAs($superAdmin)->put(route('sub-bidang.update', $subBidang), [
        'bidang_id' => $bidang->id,
        'nama_sub_bidang' => 'Baru',
    ]);
    $response->assertRedirect();
    $this->assertDatabaseHas('sub_bidang', ['id' => $subBidang->id, 'nama_sub_bidang' => 'Baru']);

    $response = $this->actingAs($superAdmin)->delete(route('sub-bidang.destroy', $subBidang));
    $response->assertRedirect();
    $this->assertDatabaseMissing('sub_bidang', ['id' => $subBidang->id]);
});

test('petani dan admin chapter dilarang mengelola master data kategori global', function () {
    $petani = User::factory()->create(['role' => 'petani']);

    $response = $this->actingAs($petani)->post(route('bidang.store'), [
        'nama_bidang' => 'Tanaman Pangan',
    ]);
    $response->assertStatus(403);

    $response = $this->actingAs($petani)->post(route('sub-bidang.store'), [
        'bidang_id' => Bidang::factory()->create()->id,
        'nama_sub_bidang' => 'Hortikultura',
    ]);
    $response->assertStatus(403);
});

test('halaman kategori produk mengirim relasi bidang, agregat operasional, dan stats lengkap', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $bidang = Bidang::factory()->create(['nama_bidang' => 'Pertanian']);
    $subBidang = SubBidang::factory()->create([
        'bidang_id' => $bidang->id,
        'nama_sub_bidang' => 'Hortikultura',
    ]);

    $kategoriTerisi = KategoriProduk::factory()->create([
        'sub_bidang_id' => $subBidang->id,
        'nama_kategori' => 'Sayuran Buah',
    ]);
    $kategoriKosong = KategoriProduk::factory()->create([
        'sub_bidang_id' => $subBidang->id,
        'nama_kategori' => 'Sayuran Akar',
    ]);

    $tanaman1 = JenisTanaman::factory()->create([
        'kategori_produk_id' => $kategoriTerisi->id,
        'nama_jenis' => 'Cabai Rawit',
        'durasi_panen_hari' => 60,
        'pola_panen' => PolaPanen::PANEN_BERULANG,
    ]);
    JenisTanaman::factory()->create([
        'kategori_produk_id' => $kategoriTerisi->id,
        'nama_jenis' => 'Timun Hijau',
        'durasi_panen_hari' => 30,
        'pola_panen' => PolaPanen::SEKALI_PANEN,
    ]);
    JenisBibitPohon::factory()->create([
        'kategori_produk_id' => $kategoriTerisi->id,
        'nama_jenis' => 'Bibit Alpukat',
        'metode_perbanyakan' => MetodePerbanyakan::OKULASI,
    ]);

    Penanaman::factory()->create([
        'jenis_id' => $tanaman1->id,
        'nama_jenis' => $tanaman1->nama_jenis,
        'status' => StatusPenanaman::DISETUJUI,
    ]);
    Penanaman::factory()->create([
        'jenis_id' => $tanaman1->id,
        'nama_jenis' => $tanaman1->nama_jenis,
        'status' => StatusPenanaman::DIAJUKAN,
    ]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $tanaman1->id,
        'stok' => 150,
    ]);

    $this->actingAs($adminPusat)
        ->get(route('kategori-produk.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kategori-produk/index')
            ->has('kategoriProduk', 2)
            ->has('subBidang', 1)
            ->has('bidangs', 1)
            ->where('stats', [
                'total_kategori' => 2,
                'total_sub_bidang' => 1,
                'total_jenis' => 3,
                'total_siklus_aktif' => 1,
                'total_produk_katalog' => 1,
                'total_tanpa_jenis' => 1,
            ])
            ->where('kategoriProduk', function ($items) use ($kategoriTerisi, $kategoriKosong): bool {
                $terisi = collect($items)->firstWhere('id', $kategoriTerisi->id);
                $kosong = collect($items)->firstWhere('id', $kategoriKosong->id);

                return $terisi !== null
                    && $kosong !== null
                    && data_get($terisi, 'sub_bidang.bidang.nama_bidang') === 'Pertanian'
                    && $terisi['total_jenis'] === 3
                    && $terisi['total_tanaman'] === 2
                    && $terisi['total_bibit'] === 1
                    && $terisi['total_siklus_aktif'] === 1
                    && $terisi['total_jenis_berproduksi'] === 1
                    && $terisi['total_produk_katalog'] === 1
                    && $terisi['rata_durasi_hari'] === 45
                    && $terisi['min_durasi_hari'] === 30
                    && $terisi['max_durasi_hari'] === 60
                    && count($terisi['jenis_produk']) === 3
                    && $kosong['total_jenis'] === 0
                    && $kosong['rata_durasi_hari'] === null;
            })
        );
});
