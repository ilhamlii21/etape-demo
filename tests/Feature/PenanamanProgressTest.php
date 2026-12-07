<?php

declare(strict_types=1);

use App\Enums\PolaPanen;
use App\Models\JenisBibitPohon;
use App\Models\JenisTanaman;
use App\Models\Penanaman;
use Carbon\Carbon;

test('penanaman tanpa tanggal tanam mengembalikan progress 0 dan estimasi panen null', function () {
    $tanaman = JenisTanaman::factory()->create(['durasi_panen_hari' => 60]);
    $penanaman = Penanaman::factory()->make([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => null,
    ]);

    expect($penanaman->hitungProgress())->toBe(0.0)
        ->and($penanaman->estimasiTanggalPanenBerikutnya())->toBeNull();
});

test('penanaman dengan tanggal tanam di masa depan mengembalikan progress 0', function () {
    $tanaman = JenisTanaman::factory()->create([
        'durasi_panen_hari' => 60,
        'pola_panen' => PolaPanen::SEKALI_PANEN,
    ]);
    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->addDays(5)->format('Y-m-d'),
    ]);

    expect($penanaman->hitungProgress())->toBe(0.0)
        ->and($penanaman->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(65)->toDateString());
});

test('penanaman sekali panen menghitung progress proporsional dan mentok 100 persen', function () {
    $tanaman = JenisTanaman::factory()->create([
        'durasi_panen_hari' => 100,
        'pola_panen' => PolaPanen::SEKALI_PANEN,
    ]);

    $penanaman25 = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(25)->format('Y-m-d'),
    ]);
    expect($penanaman25->hitungProgress())->toBe(25.0)
        ->and($penanaman25->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(75)->toDateString());

    $penanaman100 = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(100)->format('Y-m-d'),
    ]);
    expect($penanaman100->hitungProgress())->toBe(100.0)
        ->and($penanaman100->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->toDateString());

    $penanamanLewat = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(120)->format('Y-m-d'),
    ]);
    expect($penanamanLewat->hitungProgress())->toBe(100.0)
        ->and($penanamanLewat->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->subDays(20)->toDateString());
});

test('penanaman panen berulang sebelum panen pertama mengikuti durasi panen pertama', function () {
    $tanaman = JenisTanaman::factory()->create([
        'durasi_panen_hari' => 80,
        'pola_panen' => PolaPanen::PANEN_BERULANG,
        'interval_panen_hari' => 15,
    ]);

    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(40)->format('Y-m-d'),
    ]);

    expect($penanaman->hitungProgress())->toBe(50.0)
        ->and($penanaman->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(40)->toDateString());
});

test('penanaman panen berulang pas hari panen pertama mengembalikan 100 persen dan estimasi hari ini', function () {
    $tanaman = JenisTanaman::factory()->create([
        'durasi_panen_hari' => 80,
        'pola_panen' => PolaPanen::PANEN_BERULANG,
        'interval_panen_hari' => 15,
    ]);

    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(80)->format('Y-m-d'),
    ]);

    expect($penanaman->hitungProgress())->toBe(100.0)
        ->and($penanaman->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->toDateString());
});

test('penanaman panen berulang setelah panen pertama menghitung progress dan estimasi interval berikutnya', function () {
    $tanaman = JenisTanaman::factory()->create([
        'durasi_panen_hari' => 80,
        'pola_panen' => PolaPanen::PANEN_BERULANG,
        'interval_panen_hari' => 10,
    ]);

    // Hari ke-83 (3 hari setelah panen pertama, interval 10 hari -> 3/10 = 30%, sisa 7 hari lagi)
    $penanaman3Hari = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(83)->format('Y-m-d'),
    ]);

    expect($penanaman3Hari->hitungProgress())->toBe(30.0)
        ->and($penanaman3Hari->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(7)->toDateString());

    // Hari ke-90 (10 hari setelah panen pertama -> tepat interval kedua -> 100%, estimasi panen hari ini)
    $penanamanIntervalKedua = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(90)->format('Y-m-d'),
    ]);

    expect($penanamanIntervalKedua->hitungProgress())->toBe(100.0)
        ->and($penanamanIntervalKedua->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->toDateString());

    // Hari ke-95 (15 hari setelah panen pertama, interval 10 hari -> siklus ketiga berjalan 5 hari -> 5/10 = 50%, sisa 5 hari)
    $penanamanIntervalKetiga = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(95)->format('Y-m-d'),
    ]);

    expect($penanamanIntervalKetiga->hitungProgress())->toBe(50.0)
        ->and($penanamanIntervalKetiga->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(5)->toDateString());
});

test('penanaman panen berulang berhenti saat mencapai batas jumlah interval', function () {
    $tanaman = JenisTanaman::factory()->panenBerulang(durasi: 60, interval: 10, jumlahInterval: 3)->create();

    // Panen pertama: hari ke-60 (durasiPanen) -> siklus awal panen pertama
    $penanamanHari60 = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(60)->format('Y-m-d'),
    ]);
    expect($penanamanHari60->hitungProgress())->toBe(100.0)
        ->and($penanamanHari60->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->toDateString());

    // Interval ke-1 berjalan (hari ke-65): target interval 1 <= 3 -> progress 50%, estimasi H+5
    $penanamanInterval1 = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(65)->format('Y-m-d'),
    ]);
    expect($penanamanInterval1->hitungProgress())->toBe(50.0)
        ->and($penanamanInterval1->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->addDays(5)->toDateString());

    // Hari H interval ke-3 (hari ke-90): target interval 3 <= 3 -> progress 100%, estimasi hari ini
    $penanamanInterval3Selesai = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(90)->format('Y-m-d'),
    ]);
    expect($penanamanInterval3Selesai->hitungProgress())->toBe(100.0)
        ->and($penanamanInterval3Selesai->estimasiTanggalPanenBerikutnya()?->toDateString())
        ->toBe(Carbon::now()->toDateString());

    // Melewati interval ke-3 (hari ke-91): target interval 4 > 3 -> progress 100%, estimasi null
    $penanamanLewatBatas = Penanaman::factory()->create([
        'jenis_id' => $tanaman->id,
        'tanggal_tanam' => Carbon::now()->subDays(91)->format('Y-m-d'),
    ]);
    expect($penanamanLewatBatas->hitungProgress())->toBe(100.0)
        ->and($penanamanLewatBatas->estimasiTanggalPanenBerikutnya())->toBeNull();
});

test('penanaman jenis bibit pohon mengembalikan progress 0 dan estimasi panen null', function () {
    $bibit = JenisBibitPohon::factory()->create();
    $penanaman = Penanaman::factory()->create([
        'jenis_id' => $bibit->id,
        'tanggal_tanam' => Carbon::now()->subDays(50)->format('Y-m-d'),
    ]);

    expect($penanaman->hitungProgress())->toBe(0.0)
        ->and($penanaman->durasiPanenHari())->toBeNull()
        ->and($penanaman->estimasiTanggalPanenBerikutnya())->toBeNull();
});
