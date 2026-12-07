<?php

declare(strict_types=1);

use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\JenisBibitPohon;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->chapterA = ChapterPasar::factory()->create(['nama' => 'Chapter A']);
    $this->kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterA->id]);

    $this->chapterB = ChapterPasar::factory()->create(['nama' => 'Chapter B']);
    $this->kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $this->chapterB->id]);

    $this->petaniA1 = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $this->chapterA->id]);
    $this->petaniA2 = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $this->chapterA->id]);
    $this->petaniB = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $this->chapterB->id]);

    $this->adminChapterA = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $this->chapterA->id,
    ]);
    $this->adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $this->superAdmin = User::factory()->create(['role' => 'super_admin']);

    $this->lahanA1 = Lahan::factory()->create([
        'user_id' => $this->petaniA1->id,
        'kecamatan_id' => $this->kecamatanA->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);
    $this->lahanA2 = Lahan::factory()->create([
        'user_id' => $this->petaniA2->id,
        'kecamatan_id' => $this->kecamatanA->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);
    $this->lahanB = Lahan::factory()->create([
        'user_id' => $this->petaniB->id,
        'kecamatan_id' => $this->kecamatanB->id,
        'status_lahan' => StatusLahan::AKTIF,
    ]);

    $this->jenisBibit = JenisBibitPohon::factory()->create();
});

test('siklus-tanam dengan seksi=bibit dialihkan ke dashboard.bibit-pohon', function () {
    $response = $this->actingAs($this->adminPusat)->get(route('dashboard.siklus-tanam', ['seksi' => 'bibit']));

    $response->assertRedirect(route('dashboard.bibit-pohon'));
});

test('petani hanya melihat data bibit pohon miliknya sendiri', function () {
    // Bibit petani A1
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Petani A1',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    // Bibit petani A2 (chapter sama, petani beda)
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA2->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Petani A2',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    // Bibit petani B (chapter beda)
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Petani B',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    $response = $this->actingAs($this->petaniA1)->get(route('dashboard.bibit-pohon'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/BibitPohonPage')
        ->has('bibitPohons.data', 1)
        ->where('bibitPohons.data.0.nama_jenis', 'Bibit Petani A1')
    );
});

test('admin chapter hanya melihat data bibit pohon dalam chapternya', function () {
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Chapter A - 1',
        'status' => StatusPenanaman::DISETUJUI,
    ]);
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA2->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Chapter A - 2',
        'status' => StatusPenanaman::DISETUJUI,
    ]);
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit Chapter B',
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    $response = $this->actingAs($this->adminChapterA)->get(route('dashboard.bibit-pohon'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/BibitPohonPage')
        ->has('bibitPohons.data', 2)
    );
});

test('admin pusat dan super admin melihat seluruh data bibit pohon', function () {
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit 1',
    ]);
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanB->id,
        'jenis_id' => $this->jenisBibit->id,
        'nama_jenis' => 'Bibit 2',
    ]);

    $responseAdminPusat = $this->actingAs($this->adminPusat)->get(route('dashboard.bibit-pohon'));
    $responseAdminPusat->assertOk();
    $responseAdminPusat->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/BibitPohonPage')
        ->has('bibitPohons.data', 2)
    );

    $responseSuperAdmin = $this->actingAs($this->superAdmin)->get(route('dashboard.bibit-pohon'));
    $responseSuperAdmin->assertOk();
    $responseSuperAdmin->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/BibitPohonPage')
        ->has('bibitPohons.data', 2)
    );
});

test('metrik bibit disetujui menghitung record dengan status disetujui', function () {
    // 2 Disetujui
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'status' => StatusPenanaman::DISETUJUI,
        'stok_bibit' => 100,
        'tinggi_bibit_cm' => 40.0,
    ]);
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'status' => StatusPenanaman::DISETUJUI,
        'stok_bibit' => 150,
        'tinggi_bibit_cm' => 60.0,
    ]);

    // 1 Diajukan
    BibitPohon::factory()->create([
        'lahan_id' => $this->lahanA1->id,
        'jenis_id' => $this->jenisBibit->id,
        'status' => StatusPenanaman::DIAJUKAN,
        'stok_bibit' => 50,
        'tinggi_bibit_cm' => 20.0,
    ]);

    $response = $this->actingAs($this->adminPusat)->get(route('dashboard.bibit-pohon'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard/BibitPohonPage')
        ->where('stats.bibit_disetujui', 2)
        ->where('stats.diajukan', 1)
        ->where('stats.total_stok_bibit', 300)
        // JSON menormalkan float bulat menjadi int (json_encode(40.0) -> 40)
        ->where('stats.tinggi_rata_rata_cm', 40)
    );
});
