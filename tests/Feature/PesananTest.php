<?php

declare(strict_types=1);

use App\Models\DetailPesanan;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->jenis = JenisProduk::factory()->create(['nama_jenis' => 'Beras Pandan Wangi']);
    $this->kecamatan = Kecamatan::factory()->create(['nama' => 'Banyumas']);
    $this->produk = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 100,
        'harga' => 15000,
    ]);
});

test('tamu tanpa autentikasi diarahkan ke login saat mengakses rute pesanan', function () {
    $this->get(route('dashboard.pesanan'))->assertRedirect(route('login'));
    $this->post(route('pesanan.store'), [])->assertRedirect(route('login'));

    $pesanan = Pesanan::factory()->create();
    $this->get(route('pesanan.show', $pesanan))->assertRedirect(route('login'));
});

test('petani dilarang mengakses modul pesanan (403)', function () {
    $petani = User::factory()->create(['role' => 'petani']);
    $pesanan = Pesanan::factory()->create();

    $this->actingAs($petani)->get(route('dashboard.pesanan'))->assertForbidden();
    $this->actingAs($petani)->post(route('pesanan.store'), [
        'items' => [
            [
                'produk_katalog_id' => $this->produk->id,
                'jumlah' => 2,
            ],
        ],
    ])->assertForbidden();
    $this->actingAs($petani)->get(route('pesanan.show', $pesanan))->assertForbidden();
});

test('admin dapat melihat halaman dashboard pesanan dengan data katalog tersedia', function (string $role) {
    $admin = User::factory()->create(['role' => $role]);

    $pesanan = Pesanan::factory()->create([
        'dibuat_oleh' => $admin->id,
        'total_harga' => 30000,
    ]);
    DetailPesanan::factory()->create([
        'pesanan_id' => $pesanan->id,
        'produk_katalog_id' => $this->produk->id,
        'jumlah' => 2,
        'harga_satuan' => 15000,
    ]);

    $response = $this->actingAs($admin)->get(route('dashboard.pesanan'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/PesananPage')
        ->has('pesanan.data', 1)
        ->where('pesanan.data.0.detail_pesanan.0.produk_katalog.kecamatan.id', $this->kecamatan->id)
        ->has('katalogTersedia')
        ->has('kecamatans')
        ->where('stats.total_pesanan', 1)
        ->where('stats.total_nilai_pesanan', 30000)
        ->where('stats.total_volume_kg', 2)
    );
})->with(['super_admin', 'admin_pusat', 'admin_chapter']);

test('admin dapat membuat pesanan berhasil mengurangi stok dan merekam snapshot harga', function (string $role) {
    $admin = User::factory()->create(['role' => $role]);

    $produkKedua = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 50,
        'harga' => 20000,
    ]);

    $payload = [
        'items' => [
            [
                'produk_katalog_id' => $this->produk->id,
                'jumlah' => 5, // 5 * 15000 = 75000
            ],
            [
                'produk_katalog_id' => $produkKedua->id,
                'jumlah' => 2, // 2 * 20000 = 40000
            ],
        ],
    ];

    $response = $this->actingAs($admin)->post(route('pesanan.store'), $payload);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Pesanan berhasil dibuat.');

    // Stok berkurang
    expect($this->produk->fresh()->stok)->toBe(95);
    expect($produkKedua->fresh()->stok)->toBe(48);

    // Record pesanan dan detail tercatat
    $pesanan = Pesanan::where('dibuat_oleh', $admin->id)->firstOrFail();
    expect((float) $pesanan->total_harga)->toBe(115000.0);

    $details = DetailPesanan::where('pesanan_id', $pesanan->id)->get();
    expect($details)->toHaveCount(2);

    $detailPertama = $details->firstWhere('produk_katalog_id', $this->produk->id);
    expect($detailPertama)->not->toBeNull()
        ->and($detailPertama->jumlah)->toBe(5)
        ->and((float) $detailPertama->harga_satuan)->toBe(15000.0);

    $detailKedua = $details->firstWhere('produk_katalog_id', $produkKedua->id);
    expect($detailKedua)->not->toBeNull()
        ->and($detailKedua->jumlah)->toBe(2)
        ->and((float) $detailKedua->harga_satuan)->toBe(20000.0);
})->with(['super_admin', 'admin_pusat', 'admin_chapter']);

test('transaksi pesanan dibatalkan jika stok produk tidak mencukupi', function () {
    $admin = User::factory()->create(['role' => 'admin_chapter']);

    $payload = [
        'items' => [
            [
                'produk_katalog_id' => $this->produk->id,
                'jumlah' => 101, // stok hanya 100
            ],
        ],
    ];

    $response = $this->actingAs($admin)->post(route('pesanan.store'), $payload);

    $response->assertSessionHasErrors(['items']);

    // Stok tidak berubah
    expect($this->produk->fresh()->stok)->toBe(100);

    // Tidak ada pesanan yang tersimpan
    expect(Pesanan::count())->toBe(0);
    expect(DetailPesanan::count())->toBe(0);
});

test('validasi input pesanan memverifikasi array item dan produk yang valid', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($admin)->post(route('pesanan.store'), [
        'items' => [],
    ]);
    $response->assertSessionHasErrors(['items']);

    $responseInvalid = $this->actingAs($admin)->post(route('pesanan.store'), [
        'items' => [
            [
                'produk_katalog_id' => '00000000-0000-0000-0000-000000000000',
                'jumlah' => 0,
            ],
        ],
    ]);
    $responseInvalid->assertSessionHasErrors([
        'items.0.produk_katalog_id',
        'items.0.jumlah',
    ]);
});

test('admin dapat melihat rincian pesanan via endpoint show', function () {
    $admin = User::factory()->create(['role' => 'admin_pusat']);

    $pesanan = Pesanan::factory()->create([
        'dibuat_oleh' => $admin->id,
        'total_harga' => 30000,
    ]);

    DetailPesanan::factory()->create([
        'pesanan_id' => $pesanan->id,
        'produk_katalog_id' => $this->produk->id,
        'jumlah' => 2,
        'harga_satuan' => 15000,
    ]);

    $response = $this->actingAs($admin)->get(route('pesanan.show', $pesanan));

    $response->assertOk();
    $response->assertJsonPath('id', $pesanan->id);
    $response->assertJsonPath('pembuat.id', $admin->id);
    $response->assertJsonPath('detail_pesanan.0.produk_katalog.jenis_produk.id', $this->jenis->id);
    $response->assertJsonPath('detail_pesanan.0.produk_katalog.kecamatan.id', $this->kecamatan->id);
});

test('atribut harga produk katalog tidak terekspos pada props inertia rute publik', function () {
    $jenisLain = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->jenis->kategori_produk_id,
        'nama_jenis' => 'Beras Merah',
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 50,
        'harga' => 25000,
    ]);

    $kecamatanLain = Kecamatan::factory()->create(['nama' => 'Ajibarang']);
    ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $kecamatanLain->id,
        'stok' => 75,
        'harga' => 28000,
    ]);

    // 1. GET / (beranda publik)
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome', false)
            ->has('produkUnggulan')
            ->has('produkUnggulan.0.id')
            ->missing('produkUnggulan.0.harga')
        );

    // 2. GET /katalog (katalog publik)
    $this->get(route('katalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index', false)
            ->has('produk')
            ->has('produk.0.id')
            ->missing('produk.0.harga')
        );

    // 3. GET /katalog/{produkKatalog} (detail katalog publik)
    $this->get(route('katalog.show', $this->produk))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/show', false)
            ->has('produk.id')
            ->missing('produk.harga')
            ->has('produkDaerahLain.0.id')
            ->missing('produkDaerahLain.0.harga')
            ->has('terkait.0.id')
            ->missing('terkait.0.harga')
        );
});

test('snapshot harga satuan dan total harga pesanan bersifat imutabel setelah harga produk katalog diubah', function () {
    $admin = User::factory()->create(['role' => 'admin_chapter']);

    $produk = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 20,
        'harga' => 15000,
    ]);

    $this->actingAs($admin)->post(route('pesanan.store'), [
        'items' => [
            [
                'produk_katalog_id' => $produk->id,
                'jumlah' => 3,
            ],
        ],
    ])->assertRedirect();

    $pesanan = Pesanan::where('dibuat_oleh', $admin->id)->latest()->firstOrFail();
    $detail = DetailPesanan::where('pesanan_id', $pesanan->id)->firstOrFail();

    $hargaSatuanAwal = (float) $detail->harga_satuan;
    $totalHargaAwal = (float) $pesanan->total_harga;

    expect($hargaSatuanAwal)->toBe(15000.0)
        ->and($totalHargaAwal)->toBe(45000.0);

    $produk->update(['harga' => 30000]);

    $pesanan->refresh();
    $detail->refresh();

    expect((float) $detail->harga_satuan)->toBe($hargaSatuanAwal)
        ->and((float) $pesanan->total_harga)->toBe($totalHargaAwal);
});

test('transaksi pesanan multi-item di-rollback secara atomik jika salah satu stok produk tidak mencukupi', function () {
    $admin = User::factory()->create(['role' => 'admin_chapter']);

    $produkA = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 10,
        'harga' => 10000,
    ]);

    $produkB = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenis->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 2,
        'harga' => 20000,
    ]);

    $payload = [
        'items' => [
            [
                'produk_katalog_id' => $produkA->id,
                'jumlah' => 5,
            ],
            [
                'produk_katalog_id' => $produkB->id,
                'jumlah' => 10,
            ],
        ],
    ];

    $response = $this->actingAs($admin)->post(route('pesanan.store'), $payload);

    $response->assertSessionHasErrors(['items']);

    expect($produkA->fresh()->stok)->toBe(10);
    expect($produkB->fresh()->stok)->toBe(2);

    $this->assertDatabaseCount('pesanan', 0);
    $this->assertDatabaseCount('detail_pesanan', 0);
});
