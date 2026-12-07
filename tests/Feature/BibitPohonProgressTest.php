<?php

declare(strict_types=1);

use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\ItemProduksi;
use App\Models\JenisBibitPohon;
use App\Models\Lahan;
use App\Models\LaporanBibit;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;

test('bibit pohon dapat dibuat dengan factory dan atribut sesuai spesifikasi', function () {
    $bibitPohon = BibitPohon::factory()->create([
        'nama_jenis' => 'Bibit Mahoni Unggul',
        'umur_bulan' => 8,
        'tinggi_bibit_cm' => 65,
        'stok_bibit' => 250,
        'status' => StatusPenanaman::DISETUJUI,
    ]);

    expect($bibitPohon->exists)->toBeTrue()
        ->and($bibitPohon->nama_jenis)->toBe('Bibit Mahoni Unggul')
        ->and($bibitPohon->umur_bulan)->toBe(8)
        ->and($bibitPohon->tinggi_bibit_cm)->toBe(65.0)
        ->and($bibitPohon->stok_bibit)->toBe(250)
        ->and($bibitPohon->status)->toBe(StatusPenanaman::DISETUJUI)
        ->and($bibitPohon->lahan)->toBeInstanceOf(Lahan::class)
        ->and($bibitPohon->jenisProduk)->toBeInstanceOf(JenisBibitPohon::class);
});

test('hitung progress bibit pohon mengembalikan dimensi tinggi bibit dalam centimeter', function () {
    $bibitPohon = BibitPohon::factory()->create([
        'tinggi_bibit_cm' => 45.5,
    ]);

    expect($bibitPohon->hitungProgress())->toBe(45.5)
        ->and($bibitPohon->labelProgress())->toBe('45.5 cm');

    $bibitTinggi = BibitPohon::factory()->create([
        'tinggi_bibit_cm' => 120.0,
    ]);

    expect($bibitTinggi->hitungProgress())->toBe(120.0)
        ->and($bibitTinggi->labelProgress())->toBe('120 cm');
});

test('penanaman dan bibit pohon keduanya adalah turunan abstrak item produksi', function () {
    $penanaman = Penanaman::factory()->create();
    $bibitPohon = BibitPohon::factory()->create(['tinggi_bibit_cm' => 75]);

    expect($penanaman)->toBeInstanceOf(ItemProduksi::class)
        ->and($bibitPohon)->toBeInstanceOf(ItemProduksi::class);

    // Keduanya mengimplementasikan kontrak hitungProgress dan labelProgress
    $items = [$penanaman, $bibitPohon];
    foreach ($items as $item) {
        expect($item->hitungProgress())->toBeFloat()
            ->and($item->labelProgress())->toBeString();
    }

    expect($bibitPohon->labelProgress())->toBe('75 cm');
});

test('relasi lahan ke bibit pohon dan laporan bibit berfungsi dengan benar', function () {
    $lahan = Lahan::factory()->create();
    $bibit1 = BibitPohon::factory()->create(['lahan_id' => $lahan->id]);
    $bibit2 = BibitPohon::factory()->create(['lahan_id' => $lahan->id]);

    $laporan = LaporanBibit::factory()->create([
        'lahan_id' => $lahan->id,
        'bibit_id' => $bibit1->id,
    ]);

    expect($lahan->bibitPohon)->toHaveCount(2)
        ->and($lahan->laporanBibit)->toHaveCount(1)
        ->and($lahan->bibitPohon->pluck('id'))->toContain($bibit1->id, $bibit2->id)
        ->and($lahan->laporanBibit->first()->id)->toBe($laporan->id);
});

test('laporan bibit terhubung dengan benar ke pengajuan, lahan, dan bibit pohon', function () {
    $petani = User::factory()->create(['role' => 'petani']);
    $pengajuan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT,
        'status' => StatusPengajuan::DIAJUKAN,
    ]);

    $bibit = BibitPohon::factory()->create();
    $laporanBibit = LaporanBibit::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'lahan_id' => $bibit->lahan_id,
        'bibit_id' => $bibit->id,
        'tanggal_laporan' => '2026-09-04',
        'foto_url' => 'https://example.com/foto-bibit.jpg',
        'catatan' => 'Bibit tumbuh baik dengan pucuk baru.',
    ]);

    expect($pengajuan->laporanBibit)->toBeInstanceOf(LaporanBibit::class)
        ->and($pengajuan->laporanBibit->id)->toBe($laporanBibit->id)
        ->and($laporanBibit->pengajuan->id)->toBe($pengajuan->id)
        ->and($laporanBibit->bibitPohon->id)->toBe($bibit->id)
        ->and($laporanBibit->catatan)->toBe('Bibit tumbuh baik dengan pucuk baru.')
        ->and($bibit->laporanBibit)->toHaveCount(1);
});

test('database seeder berhasil memuat data bibit pohon dan laporan bibit', function () {
    $this->seed();

    $bibit = BibitPohon::where('nama_jenis', 'Bibit Jati Umur 6 Bulan')->first();
    expect($bibit)->not->toBeNull()
        ->and($bibit->tinggi_bibit_cm)->toBe(50.0)
        ->and($bibit->hitungProgress())->toBe(50.0)
        ->and($bibit->labelProgress())->toBe('50 cm');

    $laporan = LaporanBibit::where('bibit_id', $bibit->id)->first();
    expect($laporan)->not->toBeNull()
        ->and($laporan->pengajuan)->not->toBeNull()
        ->and($laporan->pengajuan->tipe_pengajuan)->toBe(TipePengajuan::LAPORAN_BIBIT);
});
