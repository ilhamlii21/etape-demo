<?php

use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pesanan;
use App\Models\User;
use Inertia\Testing\AssertableInertia;

/**
 * Seeder harus selalu menyediakan penanaman yang sudah siap panen.
 *
 * Tanpa ini, panel "Stok Pangan Siap Panen (Tersedia)" pada Overview tampil
 * kosong — persis regresi yang pernah terjadi saat tanggal tanam seeder tidak
 * selaras dengan spek durasi/interval jenis produk.
 */
test('seeder menyediakan penanaman siap panen yang mengisi panel stok tersedia', function () {
    $this->seed();

    $siapPanen = Penanaman::with('jenisProduk')->get()
        ->filter(fn (Penanaman $p): bool => $p->hitungProgress() >= 100);

    expect($siapPanen)->not->toBeEmpty();

    $superAdmin = User::where('email', 'admin@etape.com')->firstOrFail();
    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard/SuperAdminDashboard')
            ->has('readyStockItems')
            ->has('supplyComposition')
            ->has('upcomingHarvests')
        );
});

test('komposisi pasokan hasil seeder menjumlah tepat 100 persen', function () {
    $this->seed();

    $superAdmin = User::where('email', 'admin@etape.com')->firstOrFail();
    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertInertia(function (AssertableInertia $page) {
            /** @var array<int, array{persentase: int}> $komposisi */
            $komposisi = $page->toArray()['props']['supplyComposition'];

            expect($komposisi)->not->toBeEmpty();
            expect(array_sum(array_column($komposisi, 'persentase')))->toBe(100);
        });
});

test('jadwal panen mendatang hasil seeder tidak melampaui horizon 14 hari', function () {
    $this->seed();

    $superAdmin = User::where('email', 'admin@etape.com')->firstOrFail();
    $this->actingAs($superAdmin);

    $this->get(route('dashboard'))
        ->assertInertia(function (AssertableInertia $page) {
            /** @var array<int, array{hari_lagi: int}> $horizon */
            $horizon = $page->toArray()['props']['upcomingHarvests'];

            expect($horizon)->not->toBeEmpty();

            foreach ($horizon as $item) {
                expect($item['hari_lagi'])->toBeGreaterThanOrEqual(0)
                    ->toBeLessThanOrEqual(14);
            }
        });
});

test('seeder idempoten saat dijalankan dua kali', function () {
    $this->seed();
    $this->seed();

    expect(ChapterPasar::count())->toBe(10)
        ->and(Kecamatan::count())->toBe(27)
        ->and(User::where('role', 'petani')->count())->toBe(60)
        ->and(Lahan::count())->toBe(150);
});

test('seeder konsisten dijalankan pada hari yang berbeda', function () {
    $this->seed();
    $jumlahAwal = Penanaman::count();

    // Geser semua tanggal tanam, lalu seed ulang seperti dijalankan esok hari.
    Penanaman::query()->update(['tanggal_tanam' => now()->subDays(5)->format('Y-m-d')]);
    $this->seed();

    expect(Penanaman::count())->toBe($jumlahAwal);

    $siapPanen = Penanaman::with('jenisProduk')->get()
        ->filter(fn (Penanaman $p): bool => $p->hitungProgress() >= 100);

    expect($siapPanen)->not->toBeEmpty();
});

test('seeder menyemai admin, chapter, dan data cpcl ajibarang ketika berada pada environment production', function () {
    $this->app['env'] = 'production';

    try {
        $this->artisan('db:seed', ['--force' => true]);

        expect(User::where('role', 'super_admin')->exists())->toBeTrue()
            ->and(User::where('role', 'admin_pusat')->exists())->toBeTrue()
            ->and(User::where('role', 'admin_chapter')->exists())->toBeTrue()
            ->and(User::where('role', 'petani')->count())->toBe(71)
            ->and(Lahan::count())->toBe(85)
            ->and(Penanaman::count())->toBe(65)
            ->and(Kecamatan::count())->toBe(4)
            ->and(BibitPohon::count())->toBe(0)
            ->and(Pesanan::count())->toBe(0);
    } finally {
        $this->app['env'] = 'testing';
    }
});
