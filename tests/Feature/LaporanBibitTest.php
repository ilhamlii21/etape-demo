<?php

declare(strict_types=1);

use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanBibit;
use App\Models\Pengajuan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * Menyiapkan petani + lahan + bibit pohon agar pengajuan laporan bibit
 * dapat diuji end-to-end lewat rute HTTP.
 *
 * @return array{petani: User, lahan: Lahan, bibit: BibitPohon}
 */
function siapkanBibitUntukLaporan(): array
{
    $chapter = ChapterPasar::factory()->create();
    $kecamatan = Kecamatan::factory()->create(['chapter_pasar_id' => $chapter->id]);
    $petani = User::factory()->create(['role' => 'petani', 'chapter_pasar_id' => $chapter->id]);
    $lahan = Lahan::factory()->create([
        'user_id' => $petani->id,
        'kecamatan_id' => $kecamatan->id,
    ]);
    $bibit = BibitPohon::factory()->create(['lahan_id' => $lahan->id]);

    return ['petani' => $petani, 'lahan' => $lahan, 'bibit' => $bibit];
}

test('petani dapat mengajukan laporan bibit untuk bibit miliknya', function () {
    ['petani' => $petani, 'lahan' => $lahan, 'bibit' => $bibit] = siapkanBibitUntukLaporan();

    $response = $this->actingAs($petani)->post(route('pengajuan.laporan-bibit'), [
        'bibit_id' => $bibit->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-10',
        'foto_url' => 'https://example.com/bibit.jpg',
        'catatan' => 'Bibit tumbuh sehat, pucuk baru muncul.',
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'user_id' => $petani->id,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT->value,
        'status' => StatusPengajuan::DIAJUKAN->value,
    ]);

    $this->assertDatabaseHas('laporan_bibit', [
        'bibit_id' => $bibit->id,
        'lahan_id' => $lahan->id,
        'foto_url' => 'https://example.com/bibit.jpg',
        'catatan' => 'Bibit tumbuh sehat, pucuk baru muncul.',
    ]);

    $laporan = LaporanBibit::where('bibit_id', $bibit->id)->first();
    expect($laporan)->not->toBeNull()
        ->and($laporan->pengajuan)->not->toBeNull()
        ->and($laporan->pengajuan->tipe_pengajuan)->toBe(TipePengajuan::LAPORAN_BIBIT);
});

test('petani lain tidak dapat mengajukan laporan bibit atas bibit bukan miliknya', function () {
    ['bibit' => $bibit] = siapkanBibitUntukLaporan();

    $petaniLain = User::factory()->create(['role' => 'petani']);

    $response = $this->actingAs($petaniLain)->post(route('pengajuan.laporan-bibit'), [
        'bibit_id' => $bibit->id,
        'tanggal_laporan' => '2026-09-10',
    ]);

    $response->assertForbidden();

    $this->assertDatabaseCount('laporan_bibit', 0);
});

test('approve laporan bibit menyetujui pengajuan sekaligus bibit pohon', function () {
    ['petani' => $petani, 'lahan' => $lahan, 'bibit' => $bibit] = siapkanBibitUntukLaporan();

    $this->actingAs($petani)->post(route('pengajuan.laporan-bibit'), [
        'bibit_id' => $bibit->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-10',
    ]);

    $pengajuan = Pengajuan::where('tipe_pengajuan', TipePengajuan::LAPORAN_BIBIT)->latest()->first();
    expect($pengajuan)->not->toBeNull();

    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $petani->chapter_pasar_id,
    ]);

    $this->actingAs($adminChapter)
        ->post(route('pengajuan.approve', $pengajuan))
        ->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => StatusPengajuan::DISETUJUI->value,
        'disetujuiOleh' => $adminChapter->id,
    ]);

    expect($pengajuan->fresh()->resolved_at)->not->toBeNull();

    $this->assertDatabaseHas('bibit_pohon', [
        'id' => $bibit->id,
        'status' => StatusPenanaman::DISETUJUI->value,
    ]);
});

test('reject laporan bibit menandai bibit pohon ditolak', function () {
    ['petani' => $petani, 'lahan' => $lahan, 'bibit' => $bibit] = siapkanBibitUntukLaporan();

    $this->actingAs($petani)->post(route('pengajuan.laporan-bibit'), [
        'bibit_id' => $bibit->id,
        'lahan_id' => $lahan->id,
        'tanggal_laporan' => '2026-09-10',
    ]);

    $pengajuan = Pengajuan::where('tipe_pengajuan', TipePengajuan::LAPORAN_BIBIT)->latest()->first();

    $adminChapter = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $petani->chapter_pasar_id,
    ]);

    $this->actingAs($adminChapter)
        ->post(route('pengajuan.reject', $pengajuan))
        ->assertRedirect();

    $this->assertDatabaseHas('pengajuan', [
        'id' => $pengajuan->id,
        'status' => StatusPengajuan::DITOLAK->value,
    ]);

    $this->assertDatabaseHas('bibit_pohon', [
        'id' => $bibit->id,
        'status' => StatusPenanaman::DITOLAK->value,
    ]);
});

test('laporan bibit memakai lahan bibit saat lahan_id tidak dikirim', function () {
    ['petani' => $petani, 'bibit' => $bibit] = siapkanBibitUntukLaporan();

    $this->actingAs($petani)->post(route('pengajuan.laporan-bibit'), [
        'bibit_id' => $bibit->id,
        'tanggal_laporan' => '2026-09-10',
    ])->assertRedirect();

    $this->assertDatabaseHas('laporan_bibit', [
        'bibit_id' => $bibit->id,
        'lahan_id' => $bibit->lahan_id,
    ]);
});

test('pusat pelaporan memuat laporan_bibit pada props pengajuan', function () {
    ['petani' => $petani, 'lahan' => $lahan, 'bibit' => $bibit] = siapkanBibitUntukLaporan();

    $pengajuan = Pengajuan::factory()->create([
        'user_id' => $petani->id,
        'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT,
        'status' => StatusPengajuan::DIAJUKAN,
    ]);

    LaporanBibit::factory()->create([
        'pengajuan_id' => $pengajuan->id,
        'lahan_id' => $lahan->id,
        'bibit_id' => $bibit->id,
    ]);

    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);

    $this->actingAs($adminPusat)
        ->get(route('dashboard.pelaporan'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/PusatPelaporanPage')
            ->has('pengajuan', 1)
            ->where('pengajuan.0.tipe_pengajuan', TipePengajuan::LAPORAN_BIBIT->value)
            ->has('pengajuan.0.laporan_bibit')
            ->where('pengajuan.0.laporan_bibit.bibit_id', $bibit->id)
        );
});
