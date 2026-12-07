<?php

declare(strict_types=1);

use App\Enums\StatusPenanaman;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\SubBidang;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->chapterA = ChapterPasar::factory()->create(['nama' => 'Chapter A']);
    $this->chapterB = ChapterPasar::factory()->create(['nama' => 'Chapter B']);

    $this->kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterA->id]);
    $this->kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterB->id]);

    $this->petaniA = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);
    $this->petaniB = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $this->chapterB->id,
    ]);

    Lahan::factory()->create([
        'user_id' => $this->petaniA->id,
        'kecamatan_id' => $this->kecamatanA->id,
    ]);
    Lahan::factory()->create([
        'user_id' => $this->petaniB->id,
        'kecamatan_id' => $this->kecamatanB->id,
    ]);
});

test('master data petani dibatasi ke lahan dan chapter miliknya', function () {
    $this->actingAs($this->petaniA);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/PetaniDashboard')
            ->has('master.lahans', 1)
            ->where('master.lahans.0.user_id', $this->petaniA->id)
            ->has('master.chapters', 1)
            ->where('master.chapters.0.id', $this->chapterA->id)
            ->has('master.petanis', 1)
            ->where('master.petanis.0.id', $this->petaniA->id)
            ->missing('master.admins')
            ->missing('master.bidangs')
        );
});

test('master data admin chapter tidak membocorkan wilayah chapter lain', function () {
    $adminChapterA = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);

    $this->actingAs($adminChapterA);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/AdminChapterDashboard')
            ->has('master.chapters', 1)
            ->where('master.chapters.0.id', $this->chapterA->id)
            ->has('master.kecamatans', 1)
            ->where('master.kecamatans.0.id', $this->kecamatanA->id)
            ->has('master.lahans', 1)
            ->where('master.lahans.0.user_id', $this->petaniA->id)
            ->has('master.petanis', 1)
            ->where('master.petanis.0.id', $this->petaniA->id)
            ->missing('master.bidangs')
        );
});

test('master data super admin tetap lengkap termasuk taksonomi dan daftar admin', function () {
    $bidang = Bidang::factory()->create();
    SubBidang::factory()->create(['bidang_id' => $bidang->id]);
    User::factory()->create(['role' => 'admin_pusat']);

    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/SuperAdminDashboard')
            ->has('master.chapters', 2)
            ->has('master.kecamatans', 2)
            ->has('master.bidangs', 1)
            ->has('master.subBidangs', 1)
            ->has('master.admins', 1)
        );
});

test('stok siap panen dan jadwal panen hanya memuat penanaman disetujui', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $kategori = KategoriProduk::factory()->create();
    $jenis = JenisProduk::factory()->create([
        'kategori_produk_id' => $kategori->id,
        'durasi_panen_hari' => 30,
    ]);
    $lahan = Lahan::where('user_id', $this->petaniA->id)->firstOrFail();

    // Lewat masa panen dan sudah disetujui -> layak masuk pasokan.
    Penanaman::create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Disetujui Siap',
        'tanggal_tanam' => now()->subDays(60)->toDateString(),
        'status' => StatusPenanaman::DISETUJUI,
        'populasi' => 1000,
    ]);

    // Sama-sama lewat masa panen, tetapi masih diajukan -> tidak boleh dihitung.
    Penanaman::create([
        'lahan_id' => $lahan->id,
        'jenis_id' => $jenis->id,
        'nama_jenis' => 'Diajukan Siap',
        'tanggal_tanam' => now()->subDays(60)->toDateString(),
        'status' => StatusPenanaman::DIAJUKAN,
        'populasi' => 1000,
    ]);

    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(function (Assert $page) {
            /** @var array<int, array<string, mixed>> $ready */
            $ready = $page->toArray()['props']['readyStockItems'];
            $nama = array_column($ready, 'jenis');

            expect($nama)->toContain('Disetujui Siap')
                ->and($nama)->not->toContain('Diajukan Siap');
        });
});
