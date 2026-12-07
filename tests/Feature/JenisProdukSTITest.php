<?php

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Models\JenisBibitPohon;
use App\Models\JenisProduk;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Penanaman;
use App\Models\User;
use Carbon\Carbon;

test('query dasar jenis produk mengembalikan subclass sesuai kolom type', function () {
    $tanaman = JenisTanaman::factory()->create(['nama_jenis' => 'Semangka']);
    $bibit = JenisBibitPohon::factory()->create(['nama_jenis' => 'Bibit Jati']);

    $semua = JenisProduk::query()->orderBy('nama_jenis')->get();

    expect($semua)->toHaveCount(2)
        ->and($semua->firstWhere('id', $tanaman->id))->toBeInstanceOf(JenisTanaman::class)
        ->and($semua->firstWhere('id', $bibit->id))->toBeInstanceOf(JenisBibitPohon::class);
});

test('global scope subclass membatasi hasil sesuai tipenya', function () {
    JenisTanaman::factory()->count(2)->create();
    JenisBibitPohon::factory()->create();

    expect(JenisTanaman::count())->toBe(2)
        ->and(JenisBibitPohon::count())->toBe(1);
});

test('jenis produk yang dibuat lewat kelas dasar default menjadi tanaman', function () {
    $jenis = JenisProduk::create([
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Umbi Kentang',
        'durasi_panen_hari' => 90,
        'pola_panen' => PolaPanen::SEKALI_PANEN,
    ]);

    expect($jenis)->toBeInstanceOf(JenisTanaman::class)
        ->and($jenis->type->value)->toBe('tanaman');
});

test('validasi store menolak payload tanpa type', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Cabai',
        'durasi_panen_hari' => 80,
        'pola_panen' => PolaPanen::SEKALI_PANEN->value,
    ]);

    $response->assertSessionHasErrors('type');
});

test('validasi store menolak jenis tanaman tanpa durasi dan pola panen', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'tanaman',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Cabai',
    ]);

    $response->assertSessionHasErrors(['durasi_panen_hari', 'pola_panen']);
});

test('validasi store menolak kolom tanaman pada jenis bibit pohon dan sebaliknya', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    // durasi panen dilarang untuk bibit pohon
    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'bibit_pohon',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Bibit Jati',
        'metode_perbanyakan' => MetodePerbanyakan::BIBIT->value,
        'durasi_panen_hari' => 100,
    ]);
    $response->assertSessionHasErrors('durasi_panen_hari');

    // metode perbanyakan dilarang untuk tanaman
    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'tanaman',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Cabai',
        'durasi_panen_hari' => 75,
        'pola_panen' => PolaPanen::SEKALI_PANEN->value,
        'metode_perbanyakan' => MetodePerbanyakan::BIBIT->value,
    ]);
    $response->assertSessionHasErrors('metode_perbanyakan');
});

test('validasi store menolak jenis bibit pohon tanpa metode perbanyakan', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'bibit_pohon',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Bibit Jati',
    ]);

    $response->assertSessionHasErrors('metode_perbanyakan');
});

test('validasi store menuntut interval panen dan jumlah interval untuk pola panen berulang', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'tanaman',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Tomat',
        'durasi_panen_hari' => 70,
        'pola_panen' => PolaPanen::PANEN_BERULANG->value,
    ]);

    $response->assertSessionHasErrors(['interval_panen_hari', 'jumlah_interval']);
});

test('validasi store berhasil dengan interval panen dan jumlah interval untuk pola panen berulang', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($superAdmin)->post(route('jenis-produk.store'), [
        'type' => 'tanaman',
        'kategori_produk_id' => KategoriProduk::factory()->create()->id,
        'nama_jenis' => 'Cabai Rawit Berulang',
        'durasi_panen_hari' => 70,
        'pola_panen' => PolaPanen::PANEN_BERULANG->value,
        'interval_panen_hari' => 7,
        'jumlah_interval' => 12,
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('jenis_produk', [
        'nama_jenis' => 'Cabai Rawit Berulang',
        'interval_panen_hari' => 7,
        'jumlah_interval' => 12,
    ]);
});

test('update tidak dapat mengubah tipe jenis produk', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $jenis = JenisTanaman::factory()->create(['nama_jenis' => 'Semangka']);

    $response = $this->actingAs($superAdmin)->put(route('jenis-produk.update', $jenis), [
        // `type` sengaja dikirim beda — harus diabaikan karena tipe immutable.
        'type' => 'bibit_pohon',
        'kategori_produk_id' => $jenis->kategori_produk_id,
        'nama_jenis' => 'Semangka Super',
        'durasi_panen_hari' => 85,
        'pola_panen' => PolaPanen::SEKALI_PANEN->value,
    ]);

    $response->assertRedirect();

    $jenis->refresh();
    expect($jenis->type->value)->toBe('tanaman')
        ->and($jenis->nama_jenis)->toBe('Semangka Super');
});

test('update jenis bibit pohon divalidasi berdasarkan tipe model bukan payload', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $jenis = JenisBibitPohon::factory()->create();

    // Payload mengaku tanaman (durasi tanpa metode_perbanyakan) — tetap ditolak
    // karena record di route adalah bibit pohon.
    $response = $this->actingAs($superAdmin)->put(route('jenis-produk.update', $jenis), [
        'type' => 'tanaman',
        'kategori_produk_id' => $jenis->kategori_produk_id,
        'nama_jenis' => 'Bibit Jati Super',
        'durasi_panen_hari' => 85,
        'pola_panen' => PolaPanen::SEKALI_PANEN->value,
    ]);

    $response->assertSessionHasErrors(['metode_perbanyakan', 'durasi_panen_hari']);
});

test('hitung progress penanaman jenis bibit pohon selalu nol', function () {
    $bibit = JenisBibitPohon::factory()->create();
    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $bibit->id,
        'tanggal_tanam' => Carbon::now()->subDays(100),
    ]);

    expect($penanaman->hitungProgress())->toBe(0.0)
        ->and($penanaman->durasiPanenHari())->toBeNull();
});

test('hitung progress penanaman jenis tanaman mengikuti durasi panen', function () {
    $tanaman = JenisTanaman::factory()->create(['durasi_panen_hari' => 100]);
    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(25),
    ]);

    expect($penanaman->hitungProgress())->toBe(25.0)
        ->and($penanaman->durasiPanenHari())->toBe(100);
});
