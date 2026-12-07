<?php

use App\Models\ChapterPasar;
use App\Models\DetailPesanan;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\SubBidang;
use App\Models\User;

test('pengunjung tanpa autentikasi ditolak saat mengakses endpoint pencarian global', function () {
    $response = $this->getJson(route('dashboard.global-search', ['q' => 'budi']));
    $response->assertUnauthorized();
});

test('pencarian dengan karakter kurang dari 2 mengembalikan hasil kosong', function () {
    $user = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($user);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'a']));
    $response->assertOk();
    $response->assertJson([
        'query' => 'a',
        'total_matches' => 0,
        'categories' => [],
    ]);
});

test('super admin dapat mencari jenis produk, petani, lahan, chapter pasar, siklus tanam, katalog produk, dan admin', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Utama', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Banyumas Raya']);
    $kecamatan = Kecamatan::create([
        'nama' => 'Kecamatan Purwokerto Barat',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $petani = User::factory()->create([
        'nama' => 'Budi Santoso',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $subBidang = SubBidang::factory()->create();
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenis = JenisProduk::factory()->create([
        'nama_jenis' => 'Beras Pandan Wangi',
        'kategori_produk_id' => $kategori->id,
    ]);

    $lahan = Lahan::create([
        'nama_lahan' => 'Petak Sawah Budi 1',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 5000,
        'kapasitas' => 2000,
        'status_lahan' => 'aktif',
    ]);

    $siklus = Penanaman::create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Beras Pandan Wangi',
        'tanggal_tanam' => now()->toDateString(),
        'status' => 'disetujui',
        'populasi' => 1000,
    ]);

    $katalog = ProdukKatalog::create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 500,
    ]);

    $adminChapter = User::factory()->create([
        'nama' => 'Admin Chapter Timur',
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $this->actingAs($superAdmin);

    // Cari jenis produk
    $respJenis = $this->getJson(route('dashboard.global-search', ['q' => 'Pandan']));
    $respJenis->assertOk();
    $respJenis->assertJsonFragment(['title' => 'Beras Pandan Wangi']);
    $jenisItem = collect($respJenis->json('categories'))->firstWhere('name', 'Jenis Produk')['items'][0];
    // `id` otoritatif: `search` dilarang menyertai `id` (kamus bab 16), karena
    // halaman tujuan menyaring dengan pola OR sehingga entitas lain bernama sama
    // ikut lolos dan baris target kehilangan penanda.
    expect($jenisItem['url'])->toContain('id='.$jenis->id)
        ->and($jenisItem['url'])->not->toContain('search=');

    // Cari petani
    $respPetani = $this->getJson(route('dashboard.global-search', ['q' => 'Budi']));
    $respPetani->assertOk();
    $respPetani->assertJsonFragment(['title' => 'Budi Santoso']);

    // Cari lahan
    $respLahan = $this->getJson(route('dashboard.global-search', ['q' => 'Petak Sawah']));
    $respLahan->assertOk();
    $respLahan->assertJsonFragment(['title' => 'Petak Sawah Budi 1']);
    $lahanItem = collect($respLahan->json('categories'))->firstWhere('name', 'Lahan')['items'][0];
    expect($lahanItem['url'])->toContain('id='.$lahan->id);

    // Cari siklus tanam
    $respSiklus = $this->getJson(route('dashboard.global-search', ['q' => 'Pandan']));
    $siklusItem = collect($respSiklus->json('categories'))->firstWhere('name', 'Siklus Tanam')['items'][0];
    expect($siklusItem['url'])->toContain('id='.$siklus->id)
        ->and($siklusItem['subtitle'])->toContain('Progress ');

    // Cari katalog produk
    $respKatalog = $this->getJson(route('dashboard.global-search', ['q' => 'Pandan']));
    $katalogItem = collect($respKatalog->json('categories'))->firstWhere('name', 'Katalog Produk')['items'][0];
    expect($katalogItem['url'])->toContain('id='.$katalog->id);

    // Cari admin
    $respAdmin = $this->getJson(route('dashboard.global-search', ['q' => 'Chapter Timur']));
    $respAdmin->assertOk();
    $adminItem = collect($respAdmin->json('categories'))->firstWhere('name', 'Manajemen Admin')['items'][0];
    expect($adminItem['url'])->toContain('id='.$adminChapter->id);

    // Cari kecamatan dan pastikan tidak ada kata ganda "Kecamatan Kecamatan"
    $respKec = $this->getJson(route('dashboard.global-search', ['q' => 'Purwokerto']));
    $respKec->assertOk();
    $kecItem = collect($respKec->json('categories'))->firstWhere('name', 'Chapter Pasar & Kecamatan')['items'][0];
    expect($kecItem['title'])->toBe('Kecamatan Purwokerto Barat')
        ->and($kecItem['title'])->not->toContain('Kecamatan Kecamatan')
        ->and($kecItem['subtitle'])->not->toContain('Wilayah Binaan • Induk');
});

test('pencarian relasi tersembunyi menghasilkan match_reason dan pilar kategori terurut berdasarkan relevansi', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Penguji', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Barat']);
    $kecamatan = Kecamatan::create(['nama' => 'Kecamatan Ajibarang', 'chapter_pasar_id' => $chapter->id]);

    $petani = User::factory()->create([
        'nama' => 'Mulyadi Sukses',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $lahan = Lahan::create([
        'nama_lahan' => 'Hamparan Padi Ceria',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 8000,
        'kapasitas' => 3000,
        'status_lahan' => 'aktif',
    ]);

    $this->actingAs($superAdmin);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Mulyadi']));
    $response->assertOk();

    $categories = $response->json('categories');
    expect($categories)->not->toBeEmpty();

    // Kategori pertama harus 'Petani Mitra' karena nama petani cocok langsung dengan 'Mulyadi' (skor lebih tinggi)
    expect($categories[0]['name'])->toBe('Petani Mitra');

    // Lahan Hamparan Padi Ceria muncul dengan match_reason 'Petani: Mulyadi Sukses'
    $lahanCategory = collect($categories)->firstWhere('name', 'Lahan');
    expect($lahanCategory)->not->toBeNull();
    $lahanItem = collect($lahanCategory['items'])->firstWhere('title', 'Hamparan Padi Ceria');
    expect($lahanItem)->not->toBeNull();
    expect($lahanItem['match_reason'])->toBe('Petani: Mulyadi Sukses');
});

test('indikator match_reason pada siklus tanam tidak menghasilkan kata ganda seperti lahan lahan', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Penguji Lahan', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Ajibarang']);
    $kecamatan = Kecamatan::create(['nama' => 'Kecamatan Ajibarang', 'chapter_pasar_id' => $chapter->id]);

    $petani = User::factory()->create([
        'nama' => 'Petani Sentosa',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);

    // Nama lahan di seeder diawali kata "Lahan "
    $lahan = Lahan::create([
        'nama_lahan' => 'Lahan Subur Makmur',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 6000,
        'kapasitas' => 2500,
        'status_lahan' => 'aktif',
    ]);

    $subBidang = SubBidang::factory()->create();
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenis = JenisProduk::factory()->create([
        'nama_jenis' => 'Jagung Manis Super',
        'kategori_produk_id' => $kategori->id,
    ]);

    Penanaman::create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Jagung Manis Super',
        'tanggal_tanam' => now()->toDateString(),
        'status' => 'disetujui',
        'populasi' => 1200,
    ]);

    $this->actingAs($superAdmin);

    // Cari dengan kata "Subur" (hanya ada di nama lahan, memicu hidden match pada Siklus Tanam)
    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Subur']));
    $response->assertOk();

    $siklusCategory = collect($response->json('categories'))->firstWhere('name', 'Siklus Tanam');
    expect($siklusCategory)->not->toBeNull();

    $siklusItem = $siklusCategory['items'][0];
    expect($siklusItem['match_reason'])->not->toBeNull();
    // Pastikan tidak ada pengulangan "Lahan: Lahan"
    expect($siklusItem['match_reason'])->toBe('Lahan: Subur Makmur')
        ->and($siklusItem['match_reason'])->not->toContain('Lahan: Lahan');
});

test('pencarian dengan intent prefix memprioritaskan kategori target dan mendukung compound query', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Penguji 2', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Ajibarang']);
    $kecamatan = Kecamatan::create(['nama' => 'Kecamatan Ajibarang', 'chapter_pasar_id' => $chapter->id]);

    $petani = User::factory()->create([
        'nama' => 'Slamet Riyadi',
        'role' => 'petani',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $lahan = Lahan::create([
        'nama_lahan' => 'Kebun Jagung Manis',
        'kecamatan_id' => $kecamatan->id,
        'user_id' => $petani->id,
        'luas_lahan' => 4500,
        'kapasitas' => 1500,
        'status_lahan' => 'aktif',
    ]);

    $this->actingAs($superAdmin);

    // Intent prefix: "lahan slamet"
    $respIntent = $this->getJson(route('dashboard.global-search', ['q' => 'lahan slamet']));
    $respIntent->assertOk();
    $categoriesIntent = $respIntent->json('categories');
    expect($categoriesIntent)->not->toBeEmpty();
    expect($categoriesIntent[0]['name'])->toBe('Lahan');
    expect($categoriesIntent[0]['items'][0]['title'])->toBe('Kebun Jagung Manis');

    // Multi-token compound query: "kebun ajibarang slamet"
    $respCompound = $this->getJson(route('dashboard.global-search', ['q' => 'kebun ajibarang slamet']));
    $respCompound->assertOk();
    $lahanCategory = collect($respCompound->json('categories'))->firstWhere('name', 'Lahan');
    expect($lahanCategory)->not->toBeNull();
    expect($lahanCategory['items'][0]['title'])->toBe('Kebun Jagung Manis');
});

test('sistem memberikan saran query perbaikan anti-typo multi-kata di posisi mana pun tanpa menghapus kata yang benar', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Penguji Typo', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Purwokerto']);
    Kecamatan::create(['nama' => 'Kecamatan Purwokerto', 'chapter_pasar_id' => $chapter->id]);

    User::factory()->create([
        'nama' => 'Mulyadi Sukses',
        'role' => 'petani',
    ]);

    $this->actingAs($superAdmin);

    // 1. Typo kata tunggal: "muladi" -> menyarankan "Mulyadi"
    $resp1 = $this->getJson(route('dashboard.global-search', ['q' => 'muladi']));
    $resp1->assertOk();
    expect($resp1->json('suggested_query'))->toBe('Mulyadi');

    // 2. Typo di kata kedua: "lahan purwokerro" -> menyarankan "lahan Purwokerto" (kata "lahan" tidak hilang!)
    $resp2 = $this->getJson(route('dashboard.global-search', ['q' => 'lahan purwokerro']));
    $resp2->assertOk();
    expect($resp2->json('suggested_query'))->toBe('lahan Purwokerto');

    // 3. Typo di kata ketiga: "lahan sawah muladi" -> menyarankan "lahan sawah Mulyadi"
    $resp3 = $this->getJson(route('dashboard.global-search', ['q' => 'lahan sawah muladi']));
    $resp3->assertOk();
    expect($resp3->json('suggested_query'))->toBe('lahan sawah Mulyadi');
});

test('petani tidak dapat mencari data petani lain guna melindungi privasi', function () {
    $petaniA = User::factory()->create(['nama' => 'Petani A', 'role' => 'petani']);
    $petaniB = User::factory()->create(['nama' => 'Petani B Rahasia', 'role' => 'petani']);

    $this->actingAs($petaniA);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Rahasia']));
    $response->assertOk();

    // Pastikan tidak ada kategori Petani Mitra yang dikembalikan
    $categories = $response->json('categories');
    $categoryNames = array_column($categories, 'name');
    expect($categoryNames)->not->toContain('Petani Mitra');
});

/**
 * `id` otoritatif: saat id diketahui, hanya `id` yang dikirim (kamus bab 16).
 * `search` yang menyertainya membuat halaman tujuan menyaring dengan pola OR,
 * sehingga entitas lain bernama sama ikut lolos dan baris target kehilangan
 * penanda � pengguna harus menebak barisnya.
 */
test('tautan hasil pencarian tidak pernah menyertakan search bersama id', function () {
    $superAdmin = User::factory()->create(['nama' => 'Super Admin Url', 'role' => 'super_admin']);
    $chapter = ChapterPasar::create(['nama' => 'Chapter Url']);

    $subBidang = SubBidang::factory()->create();
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenis = JenisProduk::factory()->create([
        'nama_jenis' => 'Url Beras',
        'kategori_produk_id' => $kategori->id,
    ]);

    $this->actingAs($superAdmin);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Url']));
    $response->assertOk();

    $urls = collect($response->json('categories'))
        ->flatMap(fn (array $kategori) => collect($kategori['items'])->pluck('url'))
        ->all();

    expect($urls)->not->toBeEmpty();

    foreach ($urls as $url) {
        if (str_contains($url, 'id=')) {
            expect($url)->not->toContain('search=');
        }
    }
})->group('url');

/**
 * Empat tingkat klasifikasi dijaga `role:super_admin,admin_pusat` di
 * routes/web.php, sedangkan katalog produk terbuka juga untuk AdminChapter.
 * Hasil pencarian dilarang menawarkan tautan ke halaman yang penjaganya akan
 * menolak peran tersebut — jadi hanya jenis produk yang harus absen.
 */
test('admin chapter tidak menerima hasil jenis produk', function () {
    $chapter = ChapterPasar::create(['nama' => 'Chapter Tanpa Taksonomi']);
    $adminChapter = User::factory()->create([
        'nama' => 'Admin Chapter Tanpa Taksonomi',
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $subBidang = SubBidang::factory()->create();
    $kategori = KategoriProduk::factory()->create(['sub_bidang_id' => $subBidang->id]);
    $jenis = JenisProduk::factory()->create([
        'nama_jenis' => 'Rahasia Taksonomi',
        'kategori_produk_id' => $kategori->id,
    ]);

    $kecamatan = Kecamatan::create([
        'nama' => 'Kecamatan Tanpa Taksonomi',
        'chapter_pasar_id' => $chapter->id,
    ]);

    ProdukKatalog::create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 100,
    ]);

    $this->actingAs($adminChapter);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Rahasia']));
    $response->assertOk();

    $namaKategori = array_column($response->json('categories'), 'name');

    expect($namaKategori)->not->toContain('Jenis Produk');
});

/**
 * Petani tidak punya rute GET ke Pusat Pelaporan (dijaga
 * `role:super_admin,admin_pusat,admin_chapter`), jadi pengajuannya hanya bisa
 * dibuka dari seksi Ringkasan miliknya sendiri.
 */
test('petani menerima tautan ringkasan untuk pengajuannya sendiri', function () {
    $petani = User::factory()->create([
        'nama' => 'Petani Url Pengajuan',
        'role' => 'petani',
    ]);

    $pengajuan = Pengajuan::create([
        'user_id' => $petani->id,
        'tipe_pengajuan' => 'perubahan_data',
        'status' => 'diajukan',
    ]);

    $this->actingAs($petani);

    $response = $this->getJson(route('dashboard.global-search', ['q' => 'Petani Url']));
    $response->assertOk();

    $kategoriPelaporan = collect($response->json('categories'))->firstWhere('name', 'Pusat Pelaporan');

    expect($kategoriPelaporan)->not->toBeNull();

    $item = $kategoriPelaporan['items'][0];

    expect($item['url'])->toContain('tab=pengajuan')
        ->and($item['url'])->toContain('id='.$pengajuan->id)
        ->and($item['url'])->not->toContain('/dashboard/pelaporan');
});

test('admin dapat mencari pesanan berdasarkan id pendek, tagar id, pembuat, produk, dan scoped intent', function () {
    $admin = User::factory()->create(['nama' => 'Admin Pengadaan Surya', 'role' => 'admin_pusat']);
    $jenis = JenisProduk::factory()->create(['nama_jenis' => 'Beras Merah Organik']);
    $kecamatan = Kecamatan::factory()->create();
    $produk = ProdukKatalog::factory()->create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 50,
        'harga' => 25000,
    ]);

    $pesanan = Pesanan::factory()->create([
        'dibuat_oleh' => $admin->id,
        'total_harga' => 50000,
    ]);
    DetailPesanan::factory()->create([
        'pesanan_id' => $pesanan->id,
        'produk_katalog_id' => $produk->id,
        'jumlah' => 2,
        'harga_satuan' => 25000,
    ]);

    $this->actingAs($admin);

    // 1. Cocok berdasarkan ID pendek / token ID
    $shortId = substr($pesanan->id, 0, 8);
    $respShortId = $this->getJson(route('dashboard.global-search', ['q' => $shortId]));
    $respShortId->assertOk();
    $catShortId = collect($respShortId->json('categories'))->firstWhere('name', 'Pesanan');
    expect($catShortId)->not->toBeNull();
    $itemShortId = $catShortId['items'][0];
    expect($itemShortId['category'])->toBe('Pesanan')
        ->and($itemShortId['type'])->toBe('pesanan')
        ->and($itemShortId['raw_id'])->toBe($pesanan->id)
        ->and($itemShortId['url'])->toBe('/dashboard/pesanan?id='.$pesanan->id)
        ->and($itemShortId['url'])->not->toContain('search=');

    // 2. Cocok berdasarkan ID pendek dengan awalan tagar (#)
    $respHash = $this->getJson(route('dashboard.global-search', ['q' => '#'.$shortId]));
    $respHash->assertOk();
    $catHash = collect($respHash->json('categories'))->firstWhere('name', 'Pesanan');
    expect($catHash)->not->toBeNull();
    $itemHash = $catHash['items'][0];
    expect($itemHash['category'])->toBe('Pesanan')
        ->and($itemHash['type'])->toBe('pesanan')
        ->and($itemHash['raw_id'])->toBe($pesanan->id)
        ->and($itemHash['url'])->toBe('/dashboard/pesanan?id='.$pesanan->id)
        ->and($itemHash['url'])->not->toContain('search=');

    // 3. Cocok berdasarkan nama pembuat pesanan
    $respPembuat = $this->getJson(route('dashboard.global-search', ['q' => 'Surya']));
    $respPembuat->assertOk();
    $catPembuat = collect($respPembuat->json('categories'))->firstWhere('name', 'Pesanan');
    expect($catPembuat)->not->toBeNull();
    $itemPembuat = $catPembuat['items'][0];
    expect($itemPembuat['category'])->toBe('Pesanan')
        ->and($itemPembuat['type'])->toBe('pesanan')
        ->and($itemPembuat['raw_id'])->toBe($pesanan->id)
        ->and($itemPembuat['url'])->toBe('/dashboard/pesanan?id='.$pesanan->id)
        ->and($itemPembuat['subtitle'])->toContain('Admin Pengadaan Surya');

    // 4. Cocok berdasarkan nama jenis produk pada detail pesanan
    $respProduk = $this->getJson(route('dashboard.global-search', ['q' => 'Beras Merah']));
    $respProduk->assertOk();
    $catProduk = collect($respProduk->json('categories'))->firstWhere('name', 'Pesanan');
    expect($catProduk)->not->toBeNull();
    $itemProduk = $catProduk['items'][0];
    expect($itemProduk['category'])->toBe('Pesanan')
        ->and($itemProduk['type'])->toBe('pesanan')
        ->and($itemProduk['raw_id'])->toBe($pesanan->id)
        ->and($itemProduk['url'])->toBe('/dashboard/pesanan?id='.$pesanan->id)
        ->and($itemProduk['subtitle'])->toContain('Beras Merah Organik');

    // 5. Cocok dengan prefix scoped intent pesanan: <token>
    $respScoped = $this->getJson(route('dashboard.global-search', ['q' => 'pesanan: Beras Merah']));
    $respScoped->assertOk();
    $categories = $respScoped->json('categories');
    expect($categories)->not->toBeEmpty();
    expect($categories[0]['name'])->toBe('Pesanan');
    $itemScoped = $categories[0]['items'][0];
    expect($itemScoped['category'])->toBe('Pesanan')
        ->and($itemScoped['type'])->toBe('pesanan')
        ->and($itemScoped['raw_id'])->toBe($pesanan->id)
        ->and($itemScoped['url'])->toBe('/dashboard/pesanan?id='.$pesanan->id)
        ->and($itemScoped['url'])->not->toContain('search=');
});

test('peran petani tidak menerima hasil pencarian kategori pesanan', function () {
    $admin = User::factory()->create(['nama' => 'Admin Pengadaan Rahasia', 'role' => 'admin_pusat']);
    $jenis = JenisProduk::factory()->create(['nama_jenis' => 'Kopi Arabika Pesanan']);
    $kecamatan = Kecamatan::factory()->create();
    $produk = ProdukKatalog::factory()->create([
        'jenis_id' => $jenis->id,
        'kecamatan_id' => $kecamatan->id,
        'stok' => 20,
        'harga' => 35000,
    ]);

    $pesanan = Pesanan::factory()->create([
        'dibuat_oleh' => $admin->id,
        'total_harga' => 70000,
    ]);
    DetailPesanan::factory()->create([
        'pesanan_id' => $pesanan->id,
        'produk_katalog_id' => $produk->id,
        'jumlah' => 2,
        'harga_satuan' => 35000,
    ]);

    $petani = User::factory()->create(['role' => 'petani']);
    $this->actingAs($petani);

    $shortId = substr($pesanan->id, 0, 8);
    $response = $this->getJson(route('dashboard.global-search', ['q' => $shortId]));
    $response->assertOk();

    $categoryNames = array_column($response->json('categories'), 'name');
    expect($categoryNames)->not->toContain('Pesanan');

    // Uji juga jika petani mencari dengan scoped intent pesanan: <token>
    $responseScoped = $this->getJson(route('dashboard.global-search', ['q' => 'pesanan: '.$shortId]));
    $responseScoped->assertOk();
    $categoryNamesScoped = array_column($responseScoped->json('categories'), 'name');
    expect($categoryNamesScoped)->not->toContain('Pesanan');
});
