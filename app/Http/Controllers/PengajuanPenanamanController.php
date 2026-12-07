<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use App\Enums\TipePengajuan;
use App\Http\Requests\StorePengajuanLaporanBibitRequest;
use App\Http\Requests\StorePengajuanLaporanPanenRequest;
use App\Http\Requests\StorePengajuanLaporanTanamRequest;
use App\Http\Requests\StorePengajuanPerubahanDataRequest;
use App\Models\BibitPohon;
use App\Models\JenisProduk;
use App\Models\LaporanBibit;
use App\Models\LaporanPanen;
use App\Models\LaporanTanam;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\PerubahanData;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PengajuanPenanamanController extends Controller
{
    public function ajukanPerubahanData(StorePengajuanPerubahanDataRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        /** @var string $penanamanId */
        $penanamanId = $request->validated('penanaman_id');
        /** @var array<string, mixed> $dataBaruInput */
        $dataBaruInput = $request->validated('data_baru');

        $penanaman = Penanaman::findOrFail($penanamanId);

        DB::transaction(function () use ($user, $penanaman, $dataBaruInput) {
            $pengajuan = Pengajuan::create([
                'user_id' => $user->id,
                'tipe_pengajuan' => TipePengajuan::PERUBAHAN_DATA,
                'status' => StatusPengajuan::DIAJUKAN,
            ]);

            $dataLama = [
                'nama_jenis' => $penanaman->nama_jenis,
                'jenis_id' => $penanaman->jenis_id,
                'tanggal_tanam' => $penanaman->tanggal_tanam,
                'populasi' => $penanaman->populasi,
            ];

            PerubahanData::create([
                'pengajuan_id' => $pengajuan->id,
                'data_lama' => $dataLama,
                'data_baru' => array_merge(['penanaman_id' => $penanaman->id], $dataBaruInput),
            ]);
        });

        return redirect()->back()->with('success', 'Pengajuan perubahan data berhasil dikirim.');
    }

    public function ajukanLaporanPanen(StorePengajuanLaporanPanenRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        /** @var string $penanamanId */
        $penanamanId = $request->validated('penanaman_id');
        /** @var float|int $jumlahPanen */
        $jumlahPanen = $request->validated('jumlah_panen');

        $penanaman = Penanaman::findOrFail($penanamanId);
        // Invariant: LaporanPanen.lahan_id selalu sama dengan penanaman.lahan_id
        $lahanId = $penanaman->lahan_id;
        $tanggalLaporan = $request->validated('tanggal_laporan') ?? now()->toDateString();
        $fotoUrl = $request->validated('foto_url');
        $catatan = $request->validated('catatan');

        DB::transaction(function () use ($user, $penanamanId, $lahanId, $tanggalLaporan, $jumlahPanen, $fotoUrl, $catatan) {
            $pengajuan = Pengajuan::create([
                'user_id' => $user->id,
                'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
                'status' => StatusPengajuan::DIAJUKAN,
            ]);

            LaporanPanen::create([
                'pengajuan_id' => $pengajuan->id,
                'penanaman_id' => $penanamanId,
                'lahan_id' => $lahanId,
                'tanggal_laporan' => $tanggalLaporan,
                'jumlah_panen' => (int) $jumlahPanen,
                'foto_url' => $fotoUrl,
                'catatan' => $catatan,
                'sumber_pencatatan' => SumberPencatatan::PETANI,
                'dicatat_oleh' => $user->id,
            ]);
        });

        return redirect()->back()->with('success', 'Pengajuan laporan panen berhasil dikirim.');
    }

    public function ajukanLaporanTanam(StorePengajuanLaporanTanamRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        /** @var string|null $penanamanId */
        $penanamanId = $request->validated('penanaman_id');
        /** @var string|null $jenisId */
        $jenisId = $request->validated('jenis_id');
        /** @var string|null $lahanId */
        $lahanId = $request->validated('lahan_id');
        /** @var string $tanggalLaporan */
        $tanggalLaporan = (string) $request->validated('tanggal_laporan');
        /** @var string|null $fotoUrl */
        $fotoUrl = $request->validated('foto_url');
        /** @var string|null $catatan */
        $catatan = $request->validated('catatan');
        /** @var int $populasi */
        $populasi = (int) ($request->validated('populasi') ?? 1000);

        DB::transaction(function () use ($user, $penanamanId, $jenisId, $lahanId, $tanggalLaporan, $populasi, $fotoUrl, $catatan) {
            $targetPenanamanId = $penanamanId;
            $targetLahanId = $lahanId;

            if ($targetPenanamanId) {
                $penanaman = Penanaman::with('jenisProduk')->findOrFail($targetPenanamanId);
                $targetLahanId = $targetLahanId ?? $penanaman->lahan_id;
                // Ambil durasi panen secara otomatis dari jenis produk penanaman
                $durasiPanen = $penanaman->jenisProduk !== null
                    ? $penanaman->jenisProduk->durasi_panen_hari
                    : 60;
            } elseif ($jenisId && $targetLahanId) {
                /** @var JenisProduk $jenisProduk */
                $jenisProduk = JenisProduk::findOrFail($jenisId);
                // Ambil durasi panen secara otomatis dari master jenis produk
                $durasiPanen = $jenisProduk->durasi_panen_hari;

                $penanaman = Penanaman::create([
                    'lahan_id' => $targetLahanId,
                    'jenis_id' => $jenisProduk->id,
                    'nama_jenis' => $jenisProduk->nama_jenis,
                    'tanggal_tanam' => $tanggalLaporan,
                    'status' => StatusPenanaman::DIAJUKAN,
                    'populasi' => $populasi,
                ]);

                $targetPenanamanId = $penanaman->id;
            } else {
                throw new \InvalidArgumentException('Penanaman ID atau Jenis ID dan Lahan ID harus disediakan.');
            }

            $pengajuan = Pengajuan::create([
                'user_id' => $user->id,
                'tipe_pengajuan' => TipePengajuan::LAPORAN_TANAM,
                'status' => StatusPengajuan::DIAJUKAN,
            ]);

            LaporanTanam::create([
                'pengajuan_id' => $pengajuan->id,
                'penanaman_id' => $targetPenanamanId,
                'lahan_id' => $targetLahanId,
                'tanggal_laporan' => $tanggalLaporan,
                'foto_url' => $fotoUrl,
                'catatan' => $catatan,
            ]);
        });

        return redirect()->back()->with('success', 'Pengajuan laporan tanam berhasil dikirim.');
    }

    public function ajukanLaporanBibit(StorePengajuanLaporanBibitRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        /** @var string $bibitId */
        $bibitId = $request->validated('bibit_id');
        /** @var string|null $lahanId */
        $lahanId = $request->validated('lahan_id');
        /** @var string $tanggalLaporan */
        $tanggalLaporan = (string) ($request->validated('tanggal_laporan') ?? now()->toDateString());
        /** @var string|null $fotoUrl */
        $fotoUrl = $request->validated('foto_url');
        /** @var string|null $catatan */
        $catatan = $request->validated('catatan');

        $bibit = BibitPohon::findOrFail($bibitId);
        $targetLahanId = $lahanId ?? $bibit->lahan_id;

        DB::transaction(function () use ($user, $bibitId, $targetLahanId, $tanggalLaporan, $fotoUrl, $catatan) {
            $pengajuan = Pengajuan::create([
                'user_id' => $user->id,
                'tipe_pengajuan' => TipePengajuan::LAPORAN_BIBIT,
                'status' => StatusPengajuan::DIAJUKAN,
            ]);

            LaporanBibit::create([
                'pengajuan_id' => $pengajuan->id,
                'bibit_id' => $bibitId,
                'lahan_id' => $targetLahanId,
                'tanggal_laporan' => $tanggalLaporan,
                'foto_url' => $fotoUrl,
                'catatan' => $catatan,
            ]);
        });

        return redirect()->back()->with('success', 'Pengajuan laporan bibit berhasil dikirim.');
    }

    public function approve(Request $request, Pengajuan $pengajuan): RedirectResponse
    {
        /** @var User $verifier */
        $verifier = $request->user();

        if (! $verifier->can('approve', $pengajuan)) {
            abort(403, 'Tidak memiliki hak akses untuk verifikasi pengajuan.');
        }

        if ($pengajuan->status !== StatusPengajuan::DIAJUKAN) {
            return redirect()->back()->with('error', 'Pengajuan sudah diproses.');
        }

        DB::transaction(function () use ($pengajuan, $verifier) {
            $pengajuan->update([
                'status' => StatusPengajuan::DISETUJUI,
                'disetujuiOleh' => $verifier->id,
                'resolved_at' => now(),
            ]);

            if ($pengajuan->tipe_pengajuan === TipePengajuan::LAPORAN_TANAM && $pengajuan->laporanTanam) {
                $pengajuan->laporanTanam->penanaman?->update([
                    'status' => StatusPenanaman::DISETUJUI,
                ]);
            }

            if ($pengajuan->tipe_pengajuan === TipePengajuan::LAPORAN_BIBIT && $pengajuan->laporanBibit) {
                $pengajuan->laporanBibit->bibitPohon?->update([
                    'status' => StatusPenanaman::DISETUJUI,
                ]);
            }

            if ($pengajuan->tipe_pengajuan === TipePengajuan::PERUBAHAN_DATA && $pengajuan->perubahanData) {
                /** @var array<string, mixed> $dataBaru */
                $dataBaru = $pengajuan->perubahanData->data_baru;
                $targetId = $dataBaru['penanaman_id'] ?? null;

                if ($targetId && is_string($targetId)) {
                    $penanaman = Penanaman::query()->find($targetId);

                    if ($penanaman instanceof Penanaman) {
                        // Whitelist: only fields the perubahan data flow is allowed to modify
                        $allowedKeys = ['nama_jenis', 'jenis_id', 'tanggal_tanam', 'populasi'];
                        $safeData = array_intersect_key(
                            array_filter($dataBaru, fn ($val) => ! is_null($val)),
                            array_flip($allowedKeys),
                        );

                        if (! empty($safeData)) {
                            $penanaman->update($safeData);
                        }
                    }
                }
            }
        });

        return redirect()->back()->with('success', 'Pengajuan berhasil disetujui.');
    }

    public function reject(Request $request, Pengajuan $pengajuan): RedirectResponse
    {
        /** @var User $verifier */
        $verifier = $request->user();

        if (! $verifier->can('reject', $pengajuan)) {
            abort(403, 'Tidak memiliki hak akses untuk menolak pengajuan.');
        }

        if ($pengajuan->status !== StatusPengajuan::DIAJUKAN) {
            return redirect()->back()->with('error', 'Pengajuan sudah diproses.');
        }

        $pengajuan->update([
            'status' => StatusPengajuan::DITOLAK,
            'disetujuiOleh' => $verifier->id,
            'resolved_at' => now(),
        ]);

        if ($pengajuan->tipe_pengajuan === TipePengajuan::LAPORAN_TANAM && $pengajuan->laporanTanam) {
            $pengajuan->laporanTanam->penanaman?->update([
                'status' => StatusPenanaman::DITOLAK,
            ]);
        }

        if ($pengajuan->tipe_pengajuan === TipePengajuan::LAPORAN_BIBIT && $pengajuan->laporanBibit) {
            $pengajuan->laporanBibit->bibitPohon?->update([
                'status' => StatusPenanaman::DITOLAK,
            ]);
        }

        return redirect()->back()->with('success', 'Pengajuan berhasil ditolak.');
    }
}
