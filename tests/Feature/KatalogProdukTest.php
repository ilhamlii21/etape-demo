<?php

use App\Enums\PolaPanen;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisBibitPohon;
use App\Models\JenisProduk;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\ProdukKatalog;
use App\Models\SubBidang;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->chapter = ChapterPasar::factory()->create(['nama' => 'Chapter A']);
    $this->kecamatan = Kecamatan::factory()->create([
        'nama' => 'Kecamatan 1',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    $this->bidang = Bidang::factory()->create(['nama_bidang' => 'Tanaman Pangan']);
    $this->subBidang = SubBidang::factory()->create([
        'nama_sub_bidang' => 'Hortikultura',
        'bidang_id' => $this->bidang->id,
    ]);
    $this->kategori = KategoriProduk::factory()->create([
        'nama_kategori' => 'Biji-bijian',
        'sub_bidang_id' => $this->subBidang->id,
    ]);
    $this->jenisProduk = JenisProduk::factory()->create([
        'nama_jenis' => 'Jagung Manis',
        'kategori_produk_id' => $this->kategori->id,
        'durasi_panen_hari' => 100,
    ]);

    $this->petani = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapter->id,
    ]);

    $this->produk = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 300,
    ]);
});

test('pengunjung publik dapat melihat halaman katalog produk tanpa login', function () {
    $response = $this->get(route('katalog.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.stok', 300)
        ->has('chapterPasar')
        ->has('bidang')
    );
});

test('katalog produk dapat difilter berdasarkan pencarian nama', function () {
    $jenisPadi = JenisProduk::factory()->create([
        'nama_jenis' => 'Padi Ciherang',
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisPadi->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 100,
    ]);

    $response = $this->get(route('katalog.index', ['search' => 'Padi']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $jenisPadi->id)
    );
});

test('katalog produk dapat difilter berdasarkan bidang', function () {
    $bidangLain = Bidang::factory()->create(['nama_bidang' => 'Perkebunan']);
    $subBidangLain = SubBidang::factory()->create([
        'nama_sub_bidang' => 'Tanaman Rempah',
        'bidang_id' => $bidangLain->id,
    ]);
    $kategoriLain = KategoriProduk::factory()->create([
        'nama_kategori' => 'Kopi',
        'sub_bidang_id' => $subBidangLain->id,
    ]);
    $jenisProdukLain = JenisProduk::factory()->create([
        'nama_jenis' => 'Arabika',
        'kategori_produk_id' => $kategoriLain->id,
    ]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisProdukLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 50,
    ]);

    $response = $this->get(route('katalog.index', ['bidang_id' => $this->bidang->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('katalog produk dapat difilter berdasarkan sub bidang', function () {
    $subBidangLain = SubBidang::factory()->create([
        'nama_sub_bidang' => 'Tanaman Biofarmaka',
        'bidang_id' => $this->bidang->id,
    ]);
    $kategoriLain = KategoriProduk::factory()->create([
        'nama_kategori' => 'Sayuran',
        'sub_bidang_id' => $subBidangLain->id,
    ]);
    $jenisProdukLain = JenisProduk::factory()->create([
        'nama_jenis' => 'Bayam',
        'kategori_produk_id' => $kategoriLain->id,
    ]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisProdukLain->id,
        'stok' => 20,
    ]);

    $response = $this->get(route('katalog.index', ['sub_bidang_id' => $this->subBidang->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('katalog produk dapat difilter berdasarkan kategori produk', function () {
    $kategoriLain = KategoriProduk::factory()->create([
        'nama_kategori' => 'Sayuran',
        'sub_bidang_id' => $this->subBidang->id,
    ]);
    $jenisProdukLain = JenisProduk::factory()->create([
        'nama_jenis' => 'Bayam',
        'kategori_produk_id' => $kategoriLain->id,
    ]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisProdukLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 20,
    ]);

    $response = $this->get(route('katalog.index', ['kategori_produk_id' => $this->kategori->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('katalog produk dapat difilter berdasarkan jenis produk', function () {
    $jenisProdukLain = JenisProduk::factory()->create([
        'nama_jenis' => 'Jagung Pipil',
        'kategori_produk_id' => $this->kategori->id,
    ]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisProdukLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 15,
    ]);

    $response = $this->get(route('katalog.index', ['jenis_id' => $this->jenisProduk->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('katalog produk dapat difilter berdasarkan chapter pasar', function () {
    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter Brebes']);
    $kecamatanLain = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Jatibarang',
        'chapter_pasar_id' => $chapterLain->id,
    ]);
    $jenisLain = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $kecamatanLain->id,
        'stok' => 50,
    ]);

    $response = $this->get(route('katalog.index', ['chapter_pasar_id' => $this->chapter->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('katalog produk dapat difilter berdasarkan kecamatan', function () {
    $kecamatanLain = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Lain',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $jenisLain = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $kecamatanLain->id,
        'stok' => 80,
    ]);

    $response = $this->get(route('katalog.index', ['kecamatan_id' => $this->kecamatan->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/index', false)
        ->has('produk', 1)
        ->where('produk.0.jenis_id', $this->jenisProduk->id)
    );
});

test('pengunjung publik dapat melihat detail produk', function () {
    $response = $this->get(route('katalog.show', $this->produk));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('katalog/show', false)
        ->where('produk.id', $this->produk->id)
        ->where('produk.stok', 300)
    );
});

test('super admin dan admin pusat dapat menambahkan produk ke katalog', function (string $role) {
    $admin = User::factory()->create(['role' => $role]);
    $jenisBaru = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    $response = $this->actingAs($admin)->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'stok' => 250,
        'harga' => 12500,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Produk katalog berhasil ditambahkan.');
    $this->assertDatabaseHas('produk_katalog', [
        'jenis_id' => $jenisBaru->id,
        'stok' => 250,
        'harga' => 12500,
    ]);
})->with(['super_admin', 'admin_pusat']);

test('super admin dan admin pusat dapat memperbarui produk katalog', function (string $role) {
    $admin = User::factory()->create(['role' => $role]);

    $response = $this->actingAs($admin)->put(route('katalog.update', $this->produk), [
        'stok' => 500,
        'harga' => 17500,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Produk katalog berhasil diperbarui.');
    $this->assertDatabaseHas('produk_katalog', [
        'id' => $this->produk->id,
        'stok' => 500,
        'harga' => 17500,
    ]);

    $responsePatch = $this->actingAs($admin)->patch(route('katalog.update', $this->produk), [
        'stok' => 600,
        'harga' => 18000,
    ]);

    $responsePatch->assertRedirect();
    $this->assertDatabaseHas('produk_katalog', [
        'id' => $this->produk->id,
        'stok' => 600,
        'harga' => 18000,
    ]);
})->with(['super_admin', 'admin_pusat']);

test('super admin dan admin pusat dapat menghapus produk katalog', function (string $role) {
    $admin = User::factory()->create(['role' => $role]);

    $response = $this->actingAs($admin)->delete(route('katalog.destroy', $this->produk));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Produk katalog berhasil dihapus.');
    $this->assertDatabaseMissing('produk_katalog', [
        'id' => $this->produk->id,
    ]);
})->with(['super_admin', 'admin_pusat']);

test('role petani dan admin chapter dilarang melakukan mutasi katalog produk', function (string $role) {
    $user = User::factory()->create(['role' => $role]);
    $jenisBaru = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    $this->actingAs($user)->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'stok' => 100,
    ])->assertStatus(403);

    $this->actingAs($user)->put(route('katalog.update', $this->produk), [
        'stok' => 999,
    ])->assertStatus(403);

    $this->actingAs($user)->delete(route('katalog.destroy', $this->produk))
        ->assertStatus(403);
})->with(['petani', 'admin_chapter']);

test('pengunjung tanpa autentikasi dialihkan saat mencoba mutasi katalog', function () {
    $jenisBaru = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    $this->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'stok' => 100,
    ])->assertRedirect(route('login'));

    $this->put(route('katalog.update', $this->produk), [
        'stok' => 500,
    ])->assertRedirect(route('login'));

    $this->delete(route('katalog.destroy', $this->produk))
        ->assertRedirect(route('login'));
});

test('validasi input katalog produk mencegah stok negatif dan referensi jenis tidak valid', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($admin)->post(route('katalog.store'), [
        'jenis_id' => 'b76dfa87-43b8-45be-9686-2a7852c93051',
        'stok' => -10,
        'harga' => -500,
    ]);

    $response->assertSessionHasErrors(['jenis_id', 'stok', 'harga']);

    $responseUpdate = $this->actingAs($admin)->put(route('katalog.update', $this->produk), [
        'stok' => -1,
        'harga' => -100,
    ]);

    $responseUpdate->assertSessionHasErrors(['stok', 'harga']);
});

test('super admin dapat menambahkan dan memperbarui produk katalog dengan kecamatan_id', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $jenisBaru = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);

    $response = $this->actingAs($admin)->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 120,
        'harga' => 15000,
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('produk_katalog', [
        'jenis_id' => $jenisBaru->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 120,
        'harga' => 15000,
    ]);

    $katalogBaru = ProdukKatalog::where('jenis_id', $jenisBaru->id)->firstOrFail();

    $responseUpdate = $this->actingAs($admin)->put(route('katalog.update', $katalogBaru), [
        'kecamatan_id' => null,
        'stok' => 150,
        'harga' => 16000,
    ]);

    $responseUpdate->assertRedirect();
    $this->assertDatabaseHas('produk_katalog', [
        'id' => $katalogBaru->id,
        'kecamatan_id' => null,
        'stok' => 150,
        'harga' => 16000,
    ]);

    $responseInvalidKecamatan = $this->actingAs($admin)->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'kecamatan_id' => '00000000-0000-0000-0000-000000000000',
        'stok' => 10,
        'harga' => 10000,
    ]);

    $responseInvalidKecamatan->assertSessionHasErrors(['kecamatan_id']);
});

test('pengunjung publik dapat membuka tautan SIGAOKMAS tanpa login', function () {
    $response = $this->get(route('sigaokmas'));

    $response->assertRedirect();
    expect($response->headers->get('Location'))->toBeString()
        ->and($response->headers->get('Location'))->toStartWith('http');
});

test('halaman katalog produk membatasi jumlah baris per halaman', function () {
    $jenisLain = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);

    foreach (range(1, 30) as $urutan) {
        ProdukKatalog::factory()->create([
            'jenis_id' => $urutan % 2 === 0 ? $jenisLain->id : $this->jenisProduk->id,
            'kecamatan_id' => $this->kecamatan->id,
            'stok' => $urutan,
        ]);
    }

    $this->get(route('katalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index', false)
            ->has('produk', 24)
            ->where('pagination.total', 31)
            ->where('pagination.perHalaman', 24)
            ->where('pagination.halamanSekarang', 1)
            ->where('pagination.halamanTerakhir', 2)
        );

    $this->get(route('katalog.index', ['page' => 2]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index', false)
            ->has('produk', 7)
            ->where('pagination.halamanSekarang', 2)
        );
});

test('katalog produk dapat diurutkan berdasarkan stok', function () {
    $jenisLain = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 50,
    ]);

    $this->get(route('katalog.index', ['sort' => 'stok_asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index', false)
            ->where('produk.0.stok', 50)
        );

    $this->get(route('katalog.index', ['sort' => 'stok_desc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index', false)
            ->where('produk.0.stok', 300)
        );
});

test('nilai saring yang tidak sah ditolak', function () {
    $this->get(route('katalog.index', ['bidang_id' => 'bukan-uuid']))
        ->assertSessionHasErrors(['bidang_id']);

    $this->get(route('katalog.index', ['sort' => 'nama_asc']))
        ->assertSessionHasErrors(['sort']);
});

test('halaman rincian katalog menampilkan jenis produk lain pada kategori sama', function () {
    $jenisSebidang = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
        'nama_jenis' => 'Jagung Hibrida',
    ]);

    $produkSebidang = ProdukKatalog::factory()->create([
        'jenis_id' => $jenisSebidang->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 900,
    ]);

    $bidangLain = Bidang::factory()->create(['nama_bidang' => 'Perkebunan']);
    $subBidangLain = SubBidang::factory()->create(['bidang_id' => $bidangLain->id]);
    $kategoriLain = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidangLain->id]);
    $jenisLain = JenisProduk::factory()->create(['kategori_produk_id' => $kategoriLain->id]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $this->kecamatan->id,
    ]);

    $this->get(route('katalog.show', $this->produk))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/show', false)
            ->where('produk.id', $this->produk->id)
            ->has('terkait', 1)
            ->where('terkait.0.id', $produkSebidang->id)
        );
});

test('halaman rincian katalog tetap tampil untuk jenis produk tanpa pasangan kategori', function () {
    $jenisSendiri = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::where('id', $this->produk->id)->update(['jenis_id' => $jenisSendiri->id]);

    $this->get(route('katalog.show', $this->produk->fresh()))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/show', false)
            ->has('terkait', 0)
        );
});

test('ringkasan katalog menghitung produk, jenis, chapter, dan kecamatan secara unik', function () {
    $this->get(route('katalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('ringkasan.totalProduk', 1)
            ->where('ringkasan.totalJenisProduk', 1)
            ->where('ringkasan.totalChapterPasar', 1)
            ->where('ringkasan.totalKecamatan', 1)
        );

    // Jenis produk lain pada kecamatan yang sama: Chapter Pasar tetap satu.
    $jenisLain = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 10,
    ]);

    // Chapter Pasar kedua: jumlah Kecamatan ikut bertambah.
    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter B']);
    $kecamatanLain = Kecamatan::factory()->create([
        'chapter_pasar_id' => $chapterLain->id,
    ]);
    $jenisKetiga = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisKetiga->id,
        'kecamatan_id' => $kecamatanLain->id,
        'stok' => 20,
    ]);

    // Baris tanpa kecamatan: tetap dihitung sebagai produk, tetapi tidak
    // menyumbang Chapter Pasar maupun Kecamatan.
    $jenisKeempat = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisKeempat->id,
        'kecamatan_id' => null,
        'stok' => 30,
    ]);

    $this->get(route('katalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('ringkasan.totalProduk', 4)
            ->where('ringkasan.totalJenisProduk', 4)
            ->where('ringkasan.totalChapterPasar', 2)
            ->where('ringkasan.totalKecamatan', 2)
        );
});

test('ringkasan katalog mengikuti hasil saring, bukan seluruh tabel', function () {
    $bidangLain = Bidang::factory()->create(['nama_bidang' => 'Perkebunan']);
    $subBidangLain = SubBidang::factory()->create(['bidang_id' => $bidangLain->id]);
    $kategoriLain = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidangLain->id]);
    $jenisLain = JenisProduk::factory()->create(['kategori_produk_id' => $kategoriLain->id]);

    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 40,
    ]);

    $this->get(route('katalog.index', ['bidang_id' => $this->bidang->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('produk', 1)
            ->where('ringkasan.totalProduk', 1)
            ->where('ringkasan.totalJenisProduk', 1)
        );
});

test('jumlah baris per halaman katalog dapat dipilih dan dibatasi nilainya', function () {
    $this->get(route('katalog.index', ['per_page' => 12]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pagination.perHalaman', 12)
            ->where('filters.per_page', '12')
        );

    $this->get(route('katalog.index', ['per_page' => 48]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pagination.perHalaman', 48)
        );

    // Tanpa parameter, halaman memakai jumlah baris bawaan.
    $this->get(route('katalog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pagination.perHalaman', 24)
        );

    $this->get(route('katalog.index', ['per_page' => 99]))
        ->assertSessionHasErrors(['per_page']);
});

test('pilihan tampilan katalog diterima pada nilai yang sah dan ikut ke filters', function () {
    $this->get(route('katalog.index', ['view' => 'list']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.view', 'list')
        );

    $this->get(route('katalog.index', ['view' => 'kartu']))
        ->assertSessionHasErrors(['view']);
});

test('halaman beranda menampilkan maksimal 4 produk unggulan dengan stok terbesar', function () {
    $jenisA = JenisProduk::factory()->create(['nama_jenis' => 'Beras Pandan Wangi']);
    $jenisB = JenisProduk::factory()->create(['nama_jenis' => 'Cabai Rawit']);
    $jenisC = JenisProduk::factory()->create(['nama_jenis' => 'Jagung Manis']);
    $jenisD = JenisProduk::factory()->create(['nama_jenis' => 'Kedelai']);
    $jenisE = JenisProduk::factory()->create(['nama_jenis' => 'Kacang Tanah']);

    ProdukKatalog::factory()->create(['jenis_id' => $jenisA->id, 'stok' => 100]);
    ProdukKatalog::factory()->create(['jenis_id' => $jenisB->id, 'stok' => 500]);
    ProdukKatalog::factory()->create(['jenis_id' => $jenisC->id, 'stok' => 50]);
    ProdukKatalog::factory()->create(['jenis_id' => $jenisD->id, 'stok' => 1000]);
    ProdukKatalog::factory()->create(['jenis_id' => $jenisE->id, 'stok' => 800]);

    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('welcome', false)
        ->has('produkUnggulan', 4)
        ->where('produkUnggulan.0.stok', 1000)
        ->where('produkUnggulan.1.stok', 800)
        ->where('produkUnggulan.2.stok', 500)
        ->where('produkUnggulan.3.stok', 300)
        ->has('stats')
    );
});

test('halaman beranda menyertakan statistik jumlah petani dan panen raya asli', function () {
    $petaniLain = User::factory()->create(['role' => 'petani']);
    $penanaman = Penanaman::factory()->create();

    $pengajuanDisetujui = Pengajuan::factory()->create([
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
        'status' => StatusPengajuan::DISETUJUI,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDisetujui->id,
        'penanaman_id' => $penanaman->id,
    ]);

    $pengajuanDiajukan = Pengajuan::factory()->create([
        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
        'status' => StatusPengajuan::DIAJUKAN,
    ]);
    LaporanPanen::factory()->create([
        'pengajuan_id' => $pengajuanDiajukan->id,
        'penanaman_id' => $penanaman->id,
    ]);

    $expectedPetani = User::where('role', 'petani')->count();
    $expectedPanenRaya = LaporanPanen::whereHas('pengajuan', fn ($q) => $q->where('status', StatusPengajuan::DISETUJUI))->count();

    expect($expectedPetani)->toBeGreaterThanOrEqual(2);
    expect($expectedPanenRaya)->toBeGreaterThanOrEqual(1);

    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('welcome', false)
        ->has('stats')
        ->where('stats.total_petani', $expectedPetani)
        ->where('stats.total_panen_raya', $expectedPanenRaya)
    );
});

test('admin dapat menambahkan produk katalog beserta foto', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'super_admin']);
    $jenisBaru = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);
    $foto = UploadedFile::fake()->image('katalog.jpg', 600, 400);

    $response = $this->actingAs($admin)->post(route('katalog.store'), [
        'jenis_id' => $jenisBaru->id,
        'stok' => 100,
        'harga' => 20000,
        'foto' => $foto,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Produk katalog berhasil ditambahkan.');

    $katalog = ProdukKatalog::where('jenis_id', $jenisBaru->id)->first();
    expect($katalog)->not->toBeNull()
        ->foto_url->not->toBeNull();

    $relativePath = (string) preg_replace('#^.*?/storage/#', '', (string) $katalog->foto_url);
    Storage::disk('public')->assertExists($relativePath);
});

test('admin dapat mengunggah dan mengganti foto produk katalog', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'super_admin']);
    $fotoPertama = UploadedFile::fake()->image('katalog-1.jpg', 600, 400);

    $responseUpload = $this->actingAs($admin)->post(route('katalog.foto.upload', $this->produk), [
        'foto' => $fotoPertama,
    ]);

    $responseUpload->assertRedirect();
    $responseUpload->assertSessionHas('success', 'Foto produk katalog berhasil diperbarui.');

    $this->produk->refresh();
    expect($this->produk->foto_url)->not->toBeNull();
    $path1 = (string) preg_replace('#^.*?/storage/#', '', (string) $this->produk->foto_url);
    Storage::disk('public')->assertExists($path1);

    // Ganti foto
    $fotoKedua = UploadedFile::fake()->image('katalog-2.png', 800, 600);
    $responseGanti = $this->actingAs($admin)->post(route('katalog.foto.upload', $this->produk), [
        'foto' => $fotoKedua,
    ]);

    $responseGanti->assertRedirect();
    $this->produk->refresh();
    $path2 = (string) preg_replace('#^.*?/storage/#', '', (string) $this->produk->foto_url);
    Storage::disk('public')->assertExists($path2);
});

test('admin dapat menghapus foto produk katalog', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'super_admin']);
    $foto = UploadedFile::fake()->image('katalog.jpg', 600, 400);

    $this->actingAs($admin)->post(route('katalog.foto.upload', $this->produk), [
        'foto' => $foto,
    ]);

    $this->produk->refresh();
    $path = (string) preg_replace('#^.*?/storage/#', '', (string) $this->produk->foto_url);
    Storage::disk('public')->assertExists($path);

    $responseHapus = $this->actingAs($admin)->delete(route('katalog.foto.hapus', $this->produk));
    $responseHapus->assertRedirect();
    $responseHapus->assertSessionHas('success', 'Foto produk katalog berhasil dihapus.');

    $this->produk->refresh();
    expect($this->produk->foto_url)->toBeNull();
    Storage::disk('public')->assertMissing($path);
});

test('menghapus produk katalog juga menghapus foto dari storage', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'super_admin']);
    $foto = UploadedFile::fake()->image('katalog.jpg', 600, 400);

    $this->actingAs($admin)->post(route('katalog.foto.upload', $this->produk), [
        'foto' => $foto,
    ]);

    $this->produk->refresh();
    $path = (string) preg_replace('#^.*?/storage/#', '', (string) $this->produk->foto_url);
    Storage::disk('public')->assertExists($path);

    $this->actingAs($admin)->delete(route('katalog.destroy', $this->produk));

    $this->assertDatabaseMissing('produk_katalog', ['id' => $this->produk->id]);
    Storage::disk('public')->assertMissing($path);
});

test('halaman rincian katalog menghitung panen terdekat dari siklus tanam aktif pada kecamatan produk', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $lahan = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        // Durasi jenisProduk = 100 hari; tanam 93 hari lalu -> panen 7 hari lagi (2026-12-03).
        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'nama_jenis' => $this->jenisProduk->nama_jenis,
            'tanggal_tanam' => '2026-08-25',
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $this->produk))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('katalog/show', false)
                ->where('panenTerdekat.tanggal', '2026-12-03')
                ->where('panenTerdekat.sisa_hari', 7)
            );
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog memilih tanggal panen paling dekat saat ada beberapa siklus aktif', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $lahan = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        // Panen 15 hari lagi (2026-12-11)
        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(85)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        // Panen 4 hari lagi (2026-11-30) -> paling dekat
        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(96)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        // Panen 25 hari lagi (2026-12-21)
        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(75)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $this->produk))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('panenTerdekat.tanggal', '2026-11-30')
                ->where('panenTerdekat.sisa_hari', 4)
            );
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog mengembalikan sisa hari 0 saat panen jatuh hari ini', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $lahan = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(100)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $this->produk))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('panenTerdekat.tanggal', '2026-11-26')
                ->where('panenTerdekat.sisa_hari', 0)
            );
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog mengabaikan siklus belum disetujui, ditolak, kecamatan lain, dan sekali panen lewat', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $lahanSama = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        $kecamatanLain = Kecamatan::factory()->create([
            'chapter_pasar_id' => $this->chapter->id,
        ]);
        $lahanLain = Lahan::factory()->create([
            'kecamatan_id' => $kecamatanLain->id,
            'user_id' => $this->petani->id,
        ]);

        // Diajukan (tidak aktif)
        Penanaman::factory()->create([
            'lahan_id' => $lahanSama->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(95)->toDateString(),
            'status' => StatusPenanaman::DIAJUKAN,
        ]);

        // Ditolak (tidak aktif)
        Penanaman::factory()->create([
            'lahan_id' => $lahanSama->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(95)->toDateString(),
            'status' => StatusPenanaman::DITOLAK,
        ]);

        // Kecamatan lain (disetujui, tetapi di luar kecamatan produk)
        Penanaman::factory()->create([
            'lahan_id' => $lahanLain->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(95)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        // Sekali panen yang tanggal estimasinya sudah lewat (120 hari lalu, durasi 100)
        $jenisSekaliPanen = JenisTanaman::factory()->create([
            'kategori_produk_id' => $this->kategori->id,
            'durasi_panen_hari' => 100,
            'pola_panen' => PolaPanen::SEKALI_PANEN,
        ]);
        $produkSekaliPanen = ProdukKatalog::factory()->create([
            'jenis_id' => $jenisSekaliPanen->id,
            'kecamatan_id' => $this->kecamatan->id,
        ]);
        Penanaman::factory()->create([
            'lahan_id' => $lahanSama->id,
            'jenis_id' => $jenisSekaliPanen->id,
            'tanggal_tanam' => Carbon::now()->subDays(120)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $this->produk))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('panenTerdekat', null));

        $this->get(route('katalog.show', $produkSekaliPanen))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('panenTerdekat', null));
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog menghitung panen terdekat untuk pola panen berulang dan berhenti melewati batas interval', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $lahan = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        $tanamanBerulang = JenisTanaman::factory()
            ->panenBerulang(durasi: 60, interval: 10, jumlahInterval: 2)
            ->create(['kategori_produk_id' => $this->kategori->id]);

        $produkBerulang = ProdukKatalog::factory()->create([
            'jenis_id' => $tanamanBerulang->id,
            'kecamatan_id' => $this->kecamatan->id,
        ]);

        // Hari ke-64 (interval ke-1 berjalan 4 hari -> sisa 6 hari: 2026-12-02)
        $siklusAktif = Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $tanamanBerulang->id,
            'tanggal_tanam' => Carbon::now()->subDays(64)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $produkBerulang))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('panenTerdekat.tanggal', '2026-12-02')
                ->where('panenTerdekat.sisa_hari', 6)
            );

        // Ubah menjadi hari ke-85 (melewati batas 2 interval: 60 + 2*10 = 80) -> null
        $siklusAktif->update([
            'tanggal_tanam' => Carbon::now()->subDays(85)->toDateString(),
        ]);

        $this->get(route('katalog.show', $produkBerulang))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('panenTerdekat', null));
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog menghitung panen terdekat lintas kecamatan saat produk tidak memiliki kecamatan', function () {
    Carbon::setTestNow(Carbon::parse('2026-11-26 10:00:00'));

    try {
        $produkTanpaKecamatan = ProdukKatalog::factory()->create([
            'jenis_id' => $this->jenisProduk->id,
            'kecamatan_id' => null,
            'stok' => 150,
        ]);

        $lahan = Lahan::factory()->create([
            'kecamatan_id' => $this->kecamatan->id,
            'user_id' => $this->petani->id,
        ]);

        Penanaman::factory()->create([
            'lahan_id' => $lahan->id,
            'jenis_id' => $this->jenisProduk->id,
            'tanggal_tanam' => Carbon::now()->subDays(90)->toDateString(),
            'status' => StatusPenanaman::DISETUJUI,
        ]);

        $this->get(route('katalog.show', $produkTanpaKecamatan))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('panenTerdekat.tanggal', '2026-12-06')
                ->where('panenTerdekat.sisa_hari', 10)
            );
    } finally {
        Carbon::setTestNow();
    }
});

test('halaman rincian katalog mengembalikan panen terdekat null untuk jenis bibit pohon', function () {
    $bibit = JenisBibitPohon::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
    ]);
    $produkBibit = ProdukKatalog::factory()->create([
        'jenis_id' => $bibit->id,
        'kecamatan_id' => $this->kecamatan->id,
    ]);
    $lahan = Lahan::factory()->create([
        'kecamatan_id' => $this->kecamatan->id,
        'user_id' => $this->petani->id,
    ]);
    Penanaman::factory()->create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $bibit->id,
        'tanggal_tanam' => Carbon::now()->subDays(20)->toDateString(),
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    $this->get(route('katalog.show', $produkBibit))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('panenTerdekat', null));
});

test('halaman rincian katalog menampilkan produk sama dari kecamatan dan chapter pasar berbeda', function () {
    $kecamatanChapterSama = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Kemranjen',
        'chapter_pasar_id' => $this->chapter->id,
    ]);
    $produkChapterSama = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => $kecamatanChapterSama->id,
        'stok' => 450,
    ]);

    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter Banyumas Selatan']);
    $kecamatanChapterLain = Kecamatan::factory()->create([
        'nama' => 'Kecamatan Sumpiuh',
        'chapter_pasar_id' => $chapterLain->id,
    ]);
    $produkChapterLain = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => $kecamatanChapterLain->id,
        'stok' => 800,
    ]);

    $this->get(route('katalog.show', $this->produk))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('produkDaerahLain', 2)
            ->where('produkDaerahLain.0.id', $produkChapterLain->id)
            ->where('produkDaerahLain.1.id', $produkChapterSama->id)
            ->missing('produkDaerahLain.0.harga')
            ->missing('produkDaerahLain.1.harga')
        );
});

test('halaman rincian katalog mengecualikan produk saat ini, kecamatan sama, dan produk tanpa kecamatan dari daerah lain', function () {
    // Produk berbeda tetapi di kecamatan yang sama
    ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 999,
    ]);

    // Produk sama tanpa kecamatan
    ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => null,
        'stok' => 888,
    ]);

    // Jenis produk berbeda di kecamatan lain
    $jenisLain = JenisProduk::factory()->create(['kategori_produk_id' => $this->kategori->id]);
    $kecamatanLain = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapter->id]);
    ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLain->id,
        'kecamatan_id' => $kecamatanLain->id,
        'stok' => 777,
    ]);

    $this->get(route('katalog.show', $this->produk))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('produkDaerahLain', 0)
        );
});

test('halaman rincian katalog menampilkan produk daerah lain saat produk saat ini tidak memiliki kecamatan', function () {
    $produkTanpaKecamatan = ProdukKatalog::factory()->create([
        'jenis_id' => $this->jenisProduk->id,
        'kecamatan_id' => null,
        'stok' => 100,
    ]);

    $this->get(route('katalog.show', $produkTanpaKecamatan))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('produkDaerahLain', 1)
            ->where('produkDaerahLain.0.id', $this->produk->id)
        );
});

test('halaman rincian katalog membatasi produk daerah lain maksimal 4 item dan tidak menduplikasinya di terkait', function () {
    $chapterLain = ChapterPasar::factory()->create(['nama' => 'Chapter Timur']);

    foreach ([100, 250, 900, 500, 750] as $stok) {
        $kec = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterLain->id]);
        ProdukKatalog::factory()->create([
            'jenis_id' => $this->jenisProduk->id,
            'kecamatan_id' => $kec->id,
            'stok' => $stok,
        ]);
    }

    $jenisLainKategoriSama = JenisProduk::factory()->create([
        'kategori_produk_id' => $this->kategori->id,
        'nama_jenis' => 'Jagung Ketan',
    ]);
    $produkTerkait = ProdukKatalog::factory()->create([
        'jenis_id' => $jenisLainKategoriSama->id,
        'kecamatan_id' => $this->kecamatan->id,
        'stok' => 120,
    ]);

    $this->get(route('katalog.show', $this->produk))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('produkDaerahLain', 4)
            ->where('produkDaerahLain.0.stok', 900)
            ->where('produkDaerahLain.1.stok', 750)
            ->where('produkDaerahLain.2.stok', 500)
            ->where('produkDaerahLain.3.stok', 250)
            ->has('terkait', 1)
            ->where('terkait.0.id', $produkTerkait->id)
        );
});
