<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\StatusPenanaman;
use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use Carbon\Carbon;

class DashboardOverviewService
{
    /**
     * Rentang radar "Jadwal Panen Mendatang" dalam hari.
     */
    public const int HORIZON_PANEN_HARI = 14;

    public function __construct(
        protected InertiaSharedDataService $sharedData,
    ) {}

    /**
     * Format data Penanaman untuk tampilan dashboard.
     *
     * @return array<string, mixed>
     */
    public function formatPenanaman(Penanaman $p): array
    {
        $progress = $p->hitungProgress();
        $tglPanen = $p->estimasiTanggalPanenBerikutnya();
        $sisaHari = null;
        if ($tglPanen) {
            $sisaHari = (int) now()->startOfDay()->diffInDays($tglPanen->copy()->startOfDay(), false);
            $countdownNormal = $sisaHari <= 0 ? 'Siap Panen' : "{$sisaHari} Hari Lagi";
            $countdownCompact = $sisaHari <= 0 ? 'Siap' : "H-{$sisaHari}";
        } else {
            $countdownNormal = '-';
            $countdownCompact = '-';
        }
        $isReady = $progress >= 100 || ($sisaHari !== null && $sisaHari <= 0);

        return [
            'id' => $p->id,
            'lahan_id' => $p->lahan_id,
            'jenis_id' => $p->jenis_id,
            'nama_jenis' => $p->nama_jenis,
            'tanggal_tanam' => $p->tanggal_tanam,
            'populasi' => $p->populasi,
            'created_at' => $p->created_at ? $p->created_at->format('d M Y') : '-',
            'updated_at' => $p->updated_at ? $p->updated_at->format('d M Y') : '-',
            'progress_tanam' => $progress,
            'status' => $p->status->value,
            'status_stok' => $isReady ? 'Tersedia' : 'Menunggu Panen',
            'estimasi_panen' => $countdownNormal,
            'estimasi_panen_compact' => $countdownCompact,
            'sisa_hari' => $sisaHari,
            'stok_kuantitas' => $p->populasi > 1000 ? round($p->populasi / 1000, 1).' Ton' : $p->populasi.' Kg',
            'lahan' => $p->lahan ? [
                'id' => $p->lahan->id,
                'nama_lahan' => $p->lahan->nama_lahan,
                'luas_lahan' => $p->lahan->luas_lahan,
                'user' => $p->lahan->user ? [
                    'id' => $p->lahan->user->id,
                    'nama' => $p->lahan->user->nama,
                    'email' => $p->lahan->user->email,
                ] : null,
                'kecamatan' => $p->lahan->kecamatan ? [
                    'id' => $p->lahan->kecamatan->id,
                    'nama' => $p->lahan->kecamatan->nama,
                    'chapter_pasar' => $p->lahan->kecamatan->chapterPasar ? [
                        'id' => $p->lahan->kecamatan->chapterPasar->id,
                        'nama' => $p->lahan->kecamatan->chapterPasar->nama,
                    ] : null,
                ] : null,
            ] : null,
            'jenis_produk' => $p->jenisProduk ? [
                'id' => $p->jenisProduk->id,
                'nama_jenis' => $p->jenisProduk->nama_jenis,
                'type' => $p->jenisProduk->type->value,
                'durasi_panen_hari' => $p->jenisProduk->durasi_panen_hari,
                'kategori_produk' => $p->jenisProduk->kategoriProduk ? [
                    'id' => $p->jenisProduk->kategoriProduk->id,
                    'nama_kategori' => $p->jenisProduk->kategoriProduk->nama_kategori,
                ] : null,
            ] : null,
        ];
    }

    /**
     * Membangun payload data metrik, produk, notifikasi, dan master untuk Overview.
     *
     * @return array<string, mixed>
     */
    public function buildOverviewData(User $user): array
    {
        // 1. Hitung total petani aktif, chapter, kecamatan, dan pengajuan pending
        $totalPetani = User::where('role', 'petani')->count();
        $totalChapter = ChapterPasar::count();
        $totalKecamatan = Kecamatan::count();
        $totalPengajuanPending = Pengajuan::where('status', 'diajukan')->count();

        // 2. Hitung total stok tersedia dari laporan panen yang telah disetujui (dalam Ton)
        $totalStokKg = LaporanPanen::whereHas('pengajuan', fn ($q) => $q->where('status', 'disetujui'))
            ->sum('jumlah_panen');
        $totalStokTon = round($totalStokKg / 1000, 1);

        $stats = [
            'total_chapter' => $totalChapter,
            'total_kecamatan' => $totalKecamatan,
            'total_petani_aktif' => $totalPetani,
            'total_pengajuan_pending' => $totalPengajuanPending,
            'stok_tersedia_ton' => $totalStokTon,
        ];

        // 3. Data tabel produk / stok jenis terkini
        $produkList = Penanaman::with(['lahan.user', 'lahan.kecamatan.chapterPasar', 'jenisProduk.kategoriProduk'])
            ->latest()
            ->get()
            ->map(fn (Penanaman $p): array => $this->formatPenanaman($p));

        // 4. Data Stok Siap Panen (Tersedia Hari Ini) - Top 4 Jenis Produk
        $readyStockItems = $produkList->filter(function (array $p): bool {
            return $p['status'] === StatusPenanaman::DISETUJUI->value
                && ($p['status_stok'] === 'Tersedia' || $p['progress_tanam'] >= 100);
        })->map(function (array $p): array {
            // Id entitas ikut dikirim agar panel dapat menautkan jenis produk
            // dan wilayah ke halamannya (kamus bab 16: `id` otoritatif).
            return [
                'id' => $p['id'],
                'jenis_id' => $p['jenis_id'],
                'jenis' => $p['nama_jenis'],
                'chapter_id' => $p['lahan']['kecamatan']['chapter_pasar']['id'] ?? null,
                'chapter_nama' => $p['lahan']['kecamatan']['chapter_pasar']['nama'] ?? 'Chapter Pasar',
                'kecamatan_id' => $p['lahan']['kecamatan']['id'] ?? null,
                'kecamatan_nama' => $p['lahan']['kecamatan']['nama'] ?? 'Wilayah',
                'volume' => $p['stok_kuantitas'],
                'populasi' => $p['populasi'],
                'progres' => 100,
            ];
        })->sortByDesc('populasi')->values()->take(4)->toArray();

        // 5. Komposisi Pasokan Jenis Produk Siap Panen
        $sumReady = array_sum(array_column($readyStockItems, 'populasi'));
        $paletteColors = ['#d97706', '#16a34a', '#e11d48', '#8b5cf6'];
        $supplyComposition = [];
        if ($sumReady > 0) {
            foreach ($readyStockItems as $idx => $item) {
                $pct = (int) round((((int) ($item['populasi'] ?? 1000)) / $sumReady) * 100);
                $supplyComposition[] = [
                    'jenis' => (string) $item['jenis'],
                    'persentase' => max(5, $pct),
                    'volume' => (string) $item['volume'],
                    'color' => $paletteColors[$idx % count($paletteColors)],
                ];
            }
        }

        // 6. Jadwal Panen Mendatang (14 Hari ke Depan), hanya penanaman disetujui.
        $allPenanaman = Penanaman::with(['lahan.kecamatan.chapterPasar', 'jenisProduk'])
            ->where('status', StatusPenanaman::DISETUJUI)
            ->get();
        $upcomingHarvests = $allPenanaman->filter(function (Penanaman $p): bool {
            if (! $p->tanggal_tanam || ! $p->jenisProduk) {
                return false;
            }
            $durasi = (int) $p->jenisProduk->durasi_panen_hari;
            if ($durasi <= 0) {
                return false;
            }
            $tglPanen = Carbon::parse($p->tanggal_tanam)->addDays($durasi);
            $diffDays = (int) now()->diffInDays($tglPanen, false);

            return $diffDays >= 0 && $diffDays <= self::HORIZON_PANEN_HARI && $p->hitungProgress() < 100;
        })->map(function (Penanaman $p): array {
            $jenis = $p->jenisProduk;
            $durasi = $jenis ? (int) $jenis->durasi_panen_hari : 60;
            $tglPanen = Carbon::parse($p->tanggal_tanam)->addDays($durasi);
            $diffDays = max(0, (int) now()->diffInDays($tglPanen, false));
            $tonase = $p->populasi > 1000 ? round($p->populasi / 1000, 1).' Ton' : $p->populasi.' Kg';
            $kecamatan = $p->lahan?->kecamatan;
            $chapter = $kecamatan?->chapterPasar;

            return [
                'id' => $p->id,
                'jenis_id' => $p->jenis_id,
                'jenis' => $p->nama_jenis,
                'chapter_id' => $chapter?->id,
                'chapter_nama' => $chapter ? $chapter->nama : 'Chapter Pasar',
                'kecamatan_id' => $kecamatan?->id,
                'kecamatan_nama' => $kecamatan ? $kecamatan->nama : 'Wilayah',
                'hari_lagi' => $diffDays,
                'tanggal_estimasi' => $tglPanen->translatedFormat('d M Y'),
                'estimasi_volume' => $tonase,
                'progres' => $p->hitungProgress(),
            ];
        })->sortBy('hari_lagi')->values()->toArray();

        // 7. Notifikasi pengajuan diajukan untuk Quick Drawer Notifikasi
        $notifikasiList = $this->sharedData->getNotifications($user);

        // 8. Data master untuk filter modal & form drawer registrasi cepat.
        $master = $this->sharedData->getMasterData($user);

        return [
            'stats' => $stats,
            'products' => $produkList,
            'readyStockItems' => $readyStockItems,
            'upcomingHarvests' => $upcomingHarvests,
            'supplyComposition' => $supplyComposition,
            'notifications' => $notifikasiList,
            'master' => $master,
        ];
    }

    /**
     * Membangun payload data overview khusus konteks chapter.
     *
     * @return array<string, mixed>
     */
    public function buildAdminChapterData(User $user): array
    {
        $data = $this->buildOverviewData($user);
        $chapterId = $user->chapter_pasar_id;

        if ($chapterId) {
            /** @var array<int, array<string, mixed>> $products */
            $products = is_array($data['products']) ? $data['products'] : [];
            $data['products'] = array_values(array_filter($products, function (array $p) use ($chapterId): bool {
                return isset($p['lahan']['kecamatan']['chapter_pasar']['id']) && $p['lahan']['kecamatan']['chapter_pasar']['id'] === $chapterId;
            }));

            /** @var array<int, array<string, mixed>> $harvests */
            $harvests = is_array($data['upcomingHarvests']) ? $data['upcomingHarvests'] : [];
            $filteredHarvests = array_values(array_filter($harvests, function (array $h) use ($chapterId): bool {
                return ! isset($h['chapter_id']) || $h['chapter_id'] === $chapterId;
            }));
            usort($filteredHarvests, fn (array $a, array $b): int => ((int) ($a['hari_lagi'] ?? 0)) <=> ((int) ($b['hari_lagi'] ?? 0)));
            $data['upcomingHarvests'] = $filteredHarvests;

            $chapterNama = ChapterPasar::find($chapterId)?->nama;
            if ($chapterNama && is_array($data['stats'])) {
                $data['stats']['chapter_nama'] = $chapterNama;

                /** @var array<int, array<string, mixed>> $ready */
                $ready = is_array($data['readyStockItems']) ? $data['readyStockItems'] : [];
                $filteredReady = array_values(array_filter($ready, function (array $r) use ($chapterNama): bool {
                    return ! isset($r['chapter_nama']) || $r['chapter_nama'] === $chapterNama;
                }));
                if (! empty($filteredReady)) {
                    $data['readyStockItems'] = $filteredReady;
                }
            }
        }

        return $data;
    }
}
