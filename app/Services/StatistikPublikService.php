<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\StatusLahan;
use App\Enums\StatusPengajuan;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class StatistikPublikService
{
    private const int CACHE_TTL_MENIT = 5;

    private const int BATAS_JENIS_TERATAS = 10;

    /**
     * Menghitung ringkasan angka statistik publik kabupaten.
     *
     * @return array{
     *     total_panen_kg: int,
     *     luas_lahan_aktif_m2: float,
     *     jumlah_petak_aktif: int,
     *     total_petani: int,
     *     jumlah_kecamatan_petani: int
     * }
     */
    public function ringkasan(int $tahun): array
    {
        $cacheKey = "statistik_publik:ringkasan:{$tahun}";

        /** @var array{
         *     total_panen_kg: int,
         *     luas_lahan_aktif_m2: float,
         *     jumlah_petak_aktif: int,
         *     total_petani: int,
         *     jumlah_kecamatan_petani: int
         * } $hasil
         */
        $hasil = Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MENIT),
            function () use ($tahun): array {
                $awalTahun = Carbon::createFromDate($tahun, 1, 1)->toDateString();
                $awalTahunBerikutnya = Carbon::createFromDate($tahun + 1, 1, 1)->toDateString();

                $totalPanenKg = (int) DB::table('laporan_panen')
                    ->join('pengajuan', 'pengajuan.id', '=', 'laporan_panen.pengajuan_id')
                    ->where('pengajuan.status', StatusPengajuan::DISETUJUI->value)
                    ->where('laporan_panen.tanggal_laporan', '>=', $awalTahun)
                    ->where('laporan_panen.tanggal_laporan', '<', $awalTahunBerikutnya)
                    ->sum('laporan_panen.jumlah_panen');

                $agregatLahan = DB::table('lahan')
                    ->where('status_lahan', StatusLahan::AKTIF->value)
                    ->selectRaw('COALESCE(SUM(luas_lahan), 0) as total_luas, COUNT(*) as total_petak')
                    ->first();

                $luasLahanAktifM2 = $agregatLahan !== null
                    ? (float) $agregatLahan->total_luas
                    : 0.0;
                $jumlahPetakAktif = $agregatLahan !== null
                    ? (int) $agregatLahan->total_petak
                    : 0;

                $totalPetani = (int) DB::table('user')
                    ->where('role', 'petani')
                    ->count();

                $jumlahKecamatanPetani = (int) DB::table('lahan')
                    ->join('user', 'user.id', '=', 'lahan.user_id')
                    ->where('user.role', 'petani')
                    ->selectRaw('COUNT(DISTINCT lahan.kecamatan_id) as total_kecamatan')
                    ->value('total_kecamatan');

                return [
                    'total_panen_kg' => $totalPanenKg,
                    'luas_lahan_aktif_m2' => $luasLahanAktifM2,
                    'jumlah_petak_aktif' => $jumlahPetakAktif,
                    'total_petani' => $totalPetani,
                    'jumlah_kecamatan_petani' => $jumlahKecamatanPetani,
                ];
            }
        );

        return $hasil;
    }

    /**
     * Menghitung maksimal 10 jenis produk dengan total panen tertinggi pada bulan dan tahun terpilih.
     *
     * @return array{
     *     total_kg: int,
     *     lainnya_kg: int,
     *     items: list<array{
     *         peringkat: int,
     *         jenis_id: string,
     *         nama_jenis: string,
     *         total_kg: int,
     *         persen: float
     *     }>
     * }
     */
    public function jenisProdukTeratas(int $tahun, int $bulan): array
    {
        if ($bulan < 1 || $bulan > 12) {
            throw new InvalidArgumentException('Bulan harus bernilai antara 1 sampai 12.');
        }

        $cacheKey = sprintf('statistik_publik:jenis_teratas:%d-%02d', $tahun, $bulan);

        /** @var array{
         *     total_kg: int,
         *     lainnya_kg: int,
         *     items: list<array{
         *         peringkat: int,
         *         jenis_id: string,
         *         nama_jenis: string,
         *         total_kg: int,
         *         persen: float
         *     }>
         * } $hasil
         */
        $hasil = Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MENIT),
            function () use ($tahun, $bulan): array {
                $awalBulan = Carbon::createFromDate($tahun, $bulan, 1)->startOfMonth()->toDateString();
                $awalBulanBerikutnya = Carbon::createFromDate($tahun, $bulan, 1)->addMonth()->startOfMonth()->toDateString();

                $totalKg = (int) DB::table('laporan_panen')
                    ->join('pengajuan', 'pengajuan.id', '=', 'laporan_panen.pengajuan_id')
                    ->where('pengajuan.status', StatusPengajuan::DISETUJUI->value)
                    ->where('laporan_panen.tanggal_laporan', '>=', $awalBulan)
                    ->where('laporan_panen.tanggal_laporan', '<', $awalBulanBerikutnya)
                    ->sum('laporan_panen.jumlah_panen');

                if ($totalKg === 0) {
                    return [
                        'total_kg' => 0,
                        'lainnya_kg' => 0,
                        'items' => [],
                    ];
                }

                $rows = DB::table('laporan_panen')
                    ->join('pengajuan', 'pengajuan.id', '=', 'laporan_panen.pengajuan_id')
                    ->join('penanaman', 'penanaman.id', '=', 'laporan_panen.penanaman_id')
                    ->join('jenis_produk', 'jenis_produk.id', '=', 'penanaman.jenis_id')
                    ->where('pengajuan.status', StatusPengajuan::DISETUJUI->value)
                    ->where('laporan_panen.tanggal_laporan', '>=', $awalBulan)
                    ->where('laporan_panen.tanggal_laporan', '<', $awalBulanBerikutnya)
                    ->groupBy('penanaman.jenis_id', 'jenis_produk.nama_jenis')
                    ->select([
                        'penanaman.jenis_id as jenis_id',
                        'jenis_produk.nama_jenis as nama_jenis',
                        DB::raw('SUM(laporan_panen.jumlah_panen) as total_kg'),
                    ])
                    ->orderByDesc('total_kg')
                    ->orderBy('jenis_produk.nama_jenis')
                    ->orderBy('penanaman.jenis_id')
                    ->limit(self::BATAS_JENIS_TERATAS)
                    ->get();

                $items = [];
                $totalTopSepuluh = 0;

                foreach ($rows as $index => $row) {
                    $itemKg = (int) $row->total_kg;
                    $totalTopSepuluh += $itemKg;

                    $items[] = [
                        'peringkat' => $index + 1,
                        'jenis_id' => (string) $row->jenis_id,
                        'nama_jenis' => (string) $row->nama_jenis,
                        'total_kg' => $itemKg,
                        'persen' => round(($itemKg / $totalKg) * 100, 1),
                    ];
                }

                return [
                    'total_kg' => $totalKg,
                    'lainnya_kg' => max(0, $totalKg - $totalTopSepuluh),
                    'items' => $items,
                ];
            }
        );

        return $hasil;
    }

    /**
     * Mengembalikan daftar tahun dari laporan panen disetujui tertua hingga tahun berjalan (urutan menurun).
     *
     * @return list<int>
     */
    public function tahunTersedia(): array
    {
        $tahunBerjalan = (int) now()->year;
        $cacheKey = "statistik_publik:tahun_tersedia:{$tahunBerjalan}";

        /** @var list<int> $hasil */
        $hasil = Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MENIT),
            function () use ($tahunBerjalan): array {
                $minTanggal = DB::table('laporan_panen')
                    ->join('pengajuan', 'pengajuan.id', '=', 'laporan_panen.pengajuan_id')
                    ->where('pengajuan.status', StatusPengajuan::DISETUJUI->value)
                    ->min('laporan_panen.tanggal_laporan');

                if (! is_string($minTanggal) || $minTanggal === '') {
                    return [$tahunBerjalan];
                }

                $tahunTertua = min((int) substr($minTanggal, 0, 4), $tahunBerjalan);

                return range($tahunBerjalan, $tahunTertua);
            }
        );

        return $hasil;
    }
}
