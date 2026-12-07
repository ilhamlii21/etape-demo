<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipeJenisProduk;
use App\Enums\TipePengajuan;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\User;
use App\Services\DashboardOverviewService;
use App\Services\InertiaSharedDataService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected InertiaSharedDataService $sharedData,
        protected DashboardOverviewService $overviewService,
    ) {}

    /**
     * Entry point dashboard dengan role-based rendering.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        /** @var string $role */
        $role = $user->role;

        return match ($role) {
            'super_admin' => $this->superAdminOverview($user),
            'admin_pusat' => $this->adminPusatOverview($user),
            'admin_chapter' => $this->adminChapterOverview($user),
            'petani' => $this->petaniOverview($user),
            default => abort(403, 'Role tidak dikenali.'),
        };
    }

    /**
     * Menghitung data metrik dan tabel untuk Overview Super Admin.
     */
    private function superAdminOverview(User $user): Response
    {
        return Inertia::render('dashboard/SuperAdminDashboard', $this->overviewService->buildOverviewData($user));
    }

    /**
     * Menghitung data metrik dan tabel untuk Overview Admin Pusat.
     */
    private function adminPusatOverview(User $user): Response
    {
        return Inertia::render('dashboard/AdminPusatDashboard', $this->overviewService->buildOverviewData($user));
    }

    /**
     * Menghitung data metrik dan tabel untuk Overview Admin Chapter.
     */
    private function adminChapterOverview(User $user): Response
    {
        return Inertia::render('dashboard/AdminChapterDashboard', $this->overviewService->buildAdminChapterData($user));
    }

    /**
     * Overview untuk Petani.
     */
    private function petaniOverview(User $user): Response
    {
        $penanaman = Penanaman::with(['lahan.user', 'lahan.kecamatan.chapterPasar', 'jenisProduk.kategoriProduk'])
            ->whereHas('lahan', fn ($q) => $q->where('user_id', $user->id))
            ->latest()
            ->get()
            ->map(fn (Penanaman $p): array => $this->overviewService->formatPenanaman($p));

        $pengajuan = Pengajuan::with([
            'laporanPanen.penanaman.jenisProduk',
            'laporanPanen.lahan.kecamatan',
            'laporanTanam.penanaman.jenisProduk',
            'laporanTanam.lahan.kecamatan',
            'laporanBibit.bibitPohon',
            'laporanBibit.lahan.kecamatan',
            'perubahanData',
            'disetujuiOleh',
        ])
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        $lahans = Lahan::where('user_id', $user->id)
            ->with(['kecamatan.chapterPasar'])
            ->get();

        $jenisProduks = JenisProduk::with('kategoriProduk')->get();

        return Inertia::render('dashboard/PetaniDashboard', [
            'produk' => $penanaman,
            'pengajuan' => $pengajuan,
            'lahans' => $lahans,
            'jenisProduks' => $jenisProduks,
        ]);
    }

    /**
     * Halaman Data Chapter Pasar (`/dashboard/chapter-pasar`).
     */
    public function chapterPasar(): Response
    {
        $pendingPengajuanPerChapter = Pengajuan::where('status', 'diajukan')
            ->with(['user', 'laporanPanen.penanaman', 'laporanTanam.penanaman', 'perubahanData'])
            ->get()
            ->groupBy(fn (Pengajuan $p): string => $p->user ? ($p->user->chapter_pasar_id ?? '') : '');

        $chapters = ChapterPasar::with(['kecamatan.lahan.penanaman.laporanPanen.pengajuan', 'user'])->latest()->get()->map(function (ChapterPasar $c) use ($pendingPengajuanPerChapter): array {
            $adminPenanggungJawab = $c->user->first(fn ($u) => in_array($u->role, ['admin_chapter', 'admin_pusat']));
            $totalPetani = $c->user->where('role', 'petani')->count();
            $pendingList = $pendingPengajuanPerChapter->get($c->id, collect());
            $pendingCount = $pendingList->count();

            $totalLahan = $c->kecamatan->flatMap->lahan->count();
            $totalLuas = (float) $c->kecamatan->flatMap->lahan->sum('luas_lahan');
            $totalStokKg = (float) $c->kecamatan->flatMap->lahan->flatMap->penanaman->flatMap->laporanPanen
                ->filter(fn (LaporanPanen $lp): bool => $lp->pengajuan?->status === StatusPengajuan::DISETUJUI)
                ->sum('jumlah_panen');
            $totalStokTon = $totalStokKg > 0 ? round($totalStokKg / 1000, 1) : 0.0;

            return [
                'id' => $c->id,
                'nama' => $c->nama,
                'total_kecamatan' => $c->kecamatan->count(),
                'total_petani' => $totalPetani,
                'total_lahan' => $totalLahan,
                'total_luas_lahan' => $totalLuas,
                'total_stok_ton' => $totalStokTon,
                'pending_count' => $pendingCount,
                'status' => $pendingCount > 0 ? 'perlu_review' : 'aktif',
                'status_label' => $pendingCount > 0 ? "{$pendingCount} Perlu Verifikasi" : 'Normal',
                'pending_reports' => $pendingList->map(fn (Pengajuan $p): array => [
                    'id' => $p->id,
                    'petani_nama' => $p->user ? $p->user->nama : 'Petani Mitra',
                    'tipe' => $p->tipe_pengajuan->value,
                    'tipe_label' => $p->tipe_pengajuan->label(),
                    'jenis' => (match ($p->tipe_pengajuan) {
                        TipePengajuan::LAPORAN_PANEN => $p->laporanPanen?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_TANAM => $p->laporanTanam?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_BIBIT => $p->laporanBibit?->bibitPohon?->nama_jenis,
                        TipePengajuan::PERUBAHAN_DATA => is_array($p->perubahanData?->data_baru) && isset($p->perubahanData->data_baru['nama_jenis']) && is_string($p->perubahanData->data_baru['nama_jenis']) ? $p->perubahanData->data_baru['nama_jenis'] : null,
                    }) ?? 'Jenis Pangan',
                    'created_at_formatted' => $p->created_at ? $p->created_at->translatedFormat('d M Y, H:i').' WIB' : '-',
                ])->values()->toArray(),
                'kecamatan' => $c->kecamatan,
                'admin_penanggung_jawab' => $adminPenanggungJawab ? [
                    'id' => $adminPenanggungJawab->id,
                    'nama' => $adminPenanggungJawab->nama,
                    'email' => $adminPenanggungJawab->email,
                ] : null,
                'created_at' => $c->created_at ? $c->created_at->translatedFormat('d M Y') : '-',
            ];
        });

        $kecamatans = Kecamatan::all();
        $admins = User::whereIn('role', ['admin_pusat', 'admin_chapter'])->get();

        $totalChapters = $chapters->count();
        $totalKecamatans = $chapters->sum('total_kecamatan');
        $totalPetanis = $chapters->sum('total_petani');
        $totalPendings = $chapters->sum('pending_count');
        $totalLahanSum = $chapters->sum('total_lahan');
        $totalLuasSum = (float) $chapters->sum('total_luas_lahan');
        $totalStokSum = (float) $chapters->sum('total_stok_ton');

        return Inertia::render('dashboard/ChapterPasarPage', [
            'chapters' => $chapters,
            'kecamatans' => $kecamatans,
            'admins' => $admins,
            'stats' => [
                'total_chapters' => $totalChapters,
                'total_kecamatans' => $totalKecamatans,
                'total_petanis' => $totalPetanis,
                'total_pendings' => $totalPendings,
                'total_lahan' => $totalLahanSum,
                'total_luas_m2' => $totalLuasSum,
                'total_stok_ton' => $totalStokSum,
            ],
        ]);
    }

    /**
     * Halaman Data Kecamatan (`/dashboard/kecamatan`).
     */
    public function kecamatan(): Response
    {
        $pendingPengajuanPerKecamatan = Pengajuan::where('status', 'diajukan')
            ->with([
                'user',
                'laporanPanen.penanaman',
                'laporanPanen.lahan',
                'laporanTanam.penanaman',
                'laporanTanam.lahan',
                'laporanBibit.bibitPohon',
                'laporanBibit.lahan',
                'perubahanData',
            ])
            ->get()
            ->groupBy(function (Pengajuan $p): string {
                // Operator ?? memakai semantik isset() atas seluruh rantai,
                // jadi akses di kiri ?? sudah aman tanpa nullsafe.
                return (string) (
                    $p->laporanPanen->lahan->kecamatan_id
                    ?? $p->laporanTanam->lahan->kecamatan_id
                    ?? $p->laporanBibit->lahan->kecamatan_id
                    ?? ''
                );
            });

        $chapters = ChapterPasar::with('kecamatan')->get();
        $kecamatans = Kecamatan::with(['chapterPasar', 'lahan.penanaman.laporanPanen.pengajuan'])->get()->map(function (Kecamatan $k) use ($pendingPengajuanPerKecamatan): array {
            $totalLahan = $k->lahan->count();
            $totalPetani = $k->lahan->pluck('user_id')->filter()->unique()->count();
            $pendingLahanCount = $k->lahan->where('status_lahan', StatusLahan::BELUM_VERIFIKASI)->count();
            $lahanAktifCount = $k->lahan->where('status_lahan', StatusLahan::AKTIF)->count();
            $lahanInaktifCount = $k->lahan->where('status_lahan', StatusLahan::INAKTIF)->count();

            $totalLuas = (float) $k->lahan->sum('luas_lahan');
            $totalLuasProduktif = (float) $k->lahan->where('status_lahan', StatusLahan::AKTIF)->sum('luas_lahan');

            $totalStokKg = (float) $k->lahan->flatMap->penanaman->flatMap->laporanPanen
                ->filter(fn (LaporanPanen $lp): bool => $lp->pengajuan?->status === StatusPengajuan::DISETUJUI)
                ->sum('jumlah_panen');
            $totalStokTon = $totalStokKg > 0 ? round($totalStokKg / 1000, 1) : 0.0;

            $pendingPengajuanList = $pendingPengajuanPerKecamatan->get($k->id, collect());

            return [
                'id' => $k->id,
                'chapter_pasar_id' => $k->chapter_pasar_id,
                'nama' => $k->nama,
                'chapter_pasar' => $k->chapterPasar,
                'total_lahan' => $totalLahan,
                'total_petani' => $totalPetani,
                'pending_count' => $pendingLahanCount,
                'lahan_aktif_count' => $lahanAktifCount,
                'lahan_inaktif_count' => $lahanInaktifCount,
                'total_luas_lahan' => $totalLuas,
                'total_luas_produktif' => $totalLuasProduktif,
                'total_stok' => $totalStokTon,
                'status' => $pendingLahanCount > 0 ? 'perlu_review' : 'aktif',
                'status_label' => $pendingLahanCount > 0 ? "{$pendingLahanCount} Belum Verifikasi" : 'Normal',
                'pending_reports' => $pendingPengajuanList->map(fn (Pengajuan $p): array => [
                    'id' => $p->id,
                    'petani_nama' => $p->user ? $p->user->nama : 'Petani Mitra',
                    'tipe' => $p->tipe_pengajuan->value,
                    'tipe_label' => $p->tipe_pengajuan->label(),
                    'jenis' => (match ($p->tipe_pengajuan) {
                        TipePengajuan::LAPORAN_PANEN => $p->laporanPanen?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_TANAM => $p->laporanTanam?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_BIBIT => $p->laporanBibit?->bibitPohon?->nama_jenis,
                        TipePengajuan::PERUBAHAN_DATA => is_array($p->perubahanData?->data_baru) && isset($p->perubahanData->data_baru['nama_jenis']) && is_string($p->perubahanData->data_baru['nama_jenis']) ? $p->perubahanData->data_baru['nama_jenis'] : null,
                    }) ?? 'Jenis Pangan',
                    'created_at_formatted' => $p->created_at ? $p->created_at->translatedFormat('d M Y, H:i').' WIB' : '-',
                ])->values()->toArray(),
                'created_at' => $k->created_at ? $k->created_at->translatedFormat('d M Y') : '-',
            ];
        });

        return Inertia::render('dashboard/KecamatanPage', [
            'chapters' => $chapters,
            'kecamatans' => $kecamatans,
            'stats' => [
                'total_kecamatans' => $kecamatans->count(),
                'total_chapters' => $chapters->count(),
                'total_lahan' => $kecamatans->sum('total_lahan'),
                'total_pendings' => $kecamatans->sum('pending_count'),
                'total_luas_m2' => (float) $kecamatans->sum('total_luas_lahan'),
                'total_stok_ton' => (float) $kecamatans->sum('total_stok'),
            ],
        ]);
    }

    /**
     * Halaman Registrasi & Data Lahan (`/dashboard/lahan`).
     */
    public function lahan(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        // 1. Map kode lahan per kecamatan secara deterministik & stabil
        $allKecamatans = Kecamatan::all()->keyBy('id');
        $lahanOrder = Lahan::query()
            ->orderBy('created_at')
            ->orderBy('id')
            ->get(['id', 'kecamatan_id'])
            ->groupBy('kecamatan_id');

        $kodeMap = [];
        foreach ($lahanOrder as $kecId => $list) {
            $kec = $allKecamatans->get($kecId);
            $cleanName = $kec?->nama ? (preg_replace('/^(?:(?:Kecamatan|Kec\.?)\s+)+/i', '', trim($kec->nama)) ?? $kec->nama) : 'BMS';
            $codePrefix = strtoupper(substr($cleanName, 0, 3));
            foreach ($list as $idx => $item) {
                $kodeMap[$item->id] = sprintf('L-%s-%03d', $codePrefix, $idx + 1);
            }
        }

        // 2. Ambil pengajuan pending per lahan
        $pendingPengajuanPerLahan = Pengajuan::where('status', 'diajukan')
            ->with([
                'user',
                'laporanPanen.penanaman',
                'laporanPanen.lahan',
                'laporanTanam.penanaman',
                'laporanTanam.lahan',
                'laporanBibit.bibitPohon',
                'laporanBibit.lahan',
                'perubahanData',
            ])
            ->get()
            ->groupBy(function (Pengajuan $p): string {
                return (string) (
                    $p->laporanPanen->lahan_id
                    ?? $p->laporanTanam->lahan_id
                    ?? $p->laporanBibit->lahan_id
                    ?? ''
                );
            });

        $query = Lahan::with([
            'kecamatan.chapterPasar',
            'user',
            'penanaman.jenisProduk',
            'penanaman.laporanPanen.pengajuan',
            'bibitPohon',
            'laporanPanen.pengajuan',
        ])->latest();

        if ($user->role === 'admin_chapter') {
            $query->whereHas('kecamatan', function ($q) use ($user) {
                $q->where('chapter_pasar_id', $user->chapter_pasar_id);
            });
        }

        $now = now()->startOfDay();

        $lahans = $query->get()->map(function (Lahan $l) use ($kodeMap, $pendingPengajuanPerLahan, $now): array {
            $kode = $kodeMap[$l->id] ?? 'L-BMS-000';
            $statusLahan = $l->status_lahan->value;

            // Produksi yang telah disetujui
            $laporanPanenDisetujui = $l->laporanPanen->filter(fn ($lp) => $lp->pengajuan?->status === StatusPengajuan::DISETUJUI);
            $totalProduksiKg = (float) $laporanPanenDisetujui->sum('jumlah_panen');
            $totalProduksiTon = $totalProduksiKg > 0 ? round($totalProduksiKg / 1000, 1) : 0.0;
            $latestPanen = $laporanPanenDisetujui->sortByDesc('tanggal_laporan')->first();
            $panenTerakhirFormatted = $latestPanen && $latestPanen->tanggal_laporan
                ? Carbon::parse($latestPanen->tanggal_laporan)->translatedFormat('d M Y')
                : null;

            // Siklus Tanam Aktif & Menuju Panen terdekat
            $activePenanaman = $l->penanaman->filter(fn ($p) => $p->status === StatusPenanaman::DISETUJUI);
            $closestSisaHari = null;
            $closestCountdown = null;
            $closestJenis = null;

            foreach ($activePenanaman as $p) {
                $tglPanen = $p->estimasiTanggalPanenBerikutnya();
                if ($tglPanen) {
                    $sisa = (int) $now->diffInDays($tglPanen->copy()->startOfDay(), false);
                    if ($closestSisaHari === null || $sisa < $closestSisaHari) {
                        $closestSisaHari = $sisa;
                        $closestJenis = $p->nama_jenis;
                        $closestCountdown = $sisa <= 0 ? 'Siap Panen' : "H-{$sisa}";
                    }
                }
            }

            $hasActiveProduction = $activePenanaman->contains(fn ($p) => $p->hitungProgress() < 100)
                || $l->bibitPohon->contains(fn ($b) => $b->status === StatusPenanaman::DISETUJUI);
            $isIdle = ! $hasActiveProduction;

            $pendingList = $pendingPengajuanPerLahan->get($l->id, collect());

            return [
                'id' => $l->id,
                'kode' => $kode,
                'nama_lahan' => $l->nama_lahan,
                'kecamatan_id' => $l->kecamatan_id,
                'user_id' => $l->user_id,
                'luas_lahan' => $l->luas_lahan,
                'kapasitas' => $l->kapasitas,
                'status_lahan' => $statusLahan,
                'menuju_panen' => $closestCountdown,
                'menuju_panen_sisa_hari' => $closestSisaHari,
                'menuju_panen_jenis' => $closestJenis,
                'produksi_kg' => $totalProduksiKg,
                'produksi_ton' => $totalProduksiTon,
                'panen_terakhir' => $panenTerakhirFormatted,
                'siklus_aktif_count' => $activePenanaman->count(),
                'is_idle' => $isIdle,
                'pending_count' => $pendingList->count(),
                'pending_reports' => $pendingList->map(fn (Pengajuan $p): array => [
                    'id' => $p->id,
                    'petani_nama' => $p->user ? $p->user->nama : 'Petani Mitra',
                    'tipe' => $p->tipe_pengajuan->value,
                    'tipe_label' => $p->tipe_pengajuan->label(),
                    'jenis' => (match ($p->tipe_pengajuan) {
                        TipePengajuan::LAPORAN_PANEN => $p->laporanPanen?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_TANAM => $p->laporanTanam?->penanaman?->nama_jenis,
                        TipePengajuan::LAPORAN_BIBIT => $p->laporanBibit?->bibitPohon?->nama_jenis,
                        TipePengajuan::PERUBAHAN_DATA => is_array($p->perubahanData?->data_baru) && isset($p->perubahanData->data_baru['nama_jenis']) && is_string($p->perubahanData->data_baru['nama_jenis']) ? $p->perubahanData->data_baru['nama_jenis'] : null,
                    }) ?? 'Jenis Pangan',
                    'created_at_formatted' => $p->created_at ? $p->created_at->translatedFormat('d M Y, H:i').' WIB' : '-',
                ])->values()->toArray(),
                'siklus_aktif' => $activePenanaman->map(fn ($p) => [
                    'id' => $p->id,
                    'jenis_id' => $p->jenis_id,
                    'nama_jenis' => $p->nama_jenis,
                    'tanggal_tanam' => $p->tanggal_tanam ? Carbon::parse($p->tanggal_tanam)->translatedFormat('d M Y') : '-',
                    'populasi' => $p->populasi,
                    'progress_tanam' => $p->hitungProgress(),
                    'countdown' => ($tgl = $p->estimasiTanggalPanenBerikutnya())
                        ? (($s = (int) now()->startOfDay()->diffInDays($tgl->copy()->startOfDay(), false)) <= 0 ? 'Siap Panen' : "H-{$s}")
                        : '-',
                ])->values()->toArray(),
                'created_at' => $l->created_at ? $l->created_at->translatedFormat('d M Y') : '-',
                'kecamatan' => $l->kecamatan,
                'user' => $l->user ? [
                    'id' => $l->user->id,
                    'nama' => $l->user->nama,
                    'email' => $l->user->email,
                    'kontak' => $l->user->kontak,
                    'kelompok_tani' => $l->user->kelompok_tani,
                ] : null,
            ];
        });

        $kecamatans = $user->role === 'admin_chapter'
            ? Kecamatan::where('chapter_pasar_id', $user->chapter_pasar_id)->get()
            : Kecamatan::all();
        $petanis = $user->role === 'admin_chapter'
            ? User::where('role', 'petani')->where('chapter_pasar_id', $user->chapter_pasar_id)->get()
            : User::where('role', 'petani')->get();

        $stats = [
            'total_lahan' => $lahans->count(),
            'total_luas_m2' => (float) $lahans->sum('luas_lahan'),
            'total_luas_produktif' => (float) $lahans->where('status_lahan', 'aktif')->sum('luas_lahan'),
            'total_belum_verifikasi' => $lahans->where('status_lahan', 'belum_verifikasi')->count(),
            'total_idle' => $lahans->where('is_idle', true)->count(),
            'total_produksi_ton' => round($lahans->sum('produksi_kg') / 1000, 1),
        ];

        return Inertia::render('dashboard/LahanPage', [
            'lahans' => $lahans,
            'stats' => $stats,
            'kecamatans' => $kecamatans,
            'petanis' => $petanis,
        ]);
    }

    /**
     * Halaman Manajemen Produk Katalog (`/dashboard/produk-katalog`).
     */
    public function produkKatalog(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $query = ProdukKatalog::with([
            'jenisProduk.kategoriProduk.subBidang.bidang',
            'kecamatan.chapterPasar',
        ]);

        if ($user->role === 'admin_chapter') {
            $query->where(function ($q) use ($user) {
                $q->whereHas('kecamatan', function ($qk) use ($user) {
                    $qk->where('chapter_pasar_id', $user->chapter_pasar_id);
                })->orWhereHas('jenisProduk.penanaman.lahan.kecamatan', function ($qp) use ($user) {
                    $qp->where('chapter_pasar_id', $user->chapter_pasar_id);
                });
            });
        }

        $katalogs = $query->latest()
            ->get()
            ->map(function (ProdukKatalog $pk): array {
                return [
                    'id' => $pk->id,
                    'jenis_id' => $pk->jenis_id,
                    'kecamatan_id' => $pk->kecamatan_id,
                    'stok' => $pk->stok,
                    'harga' => $pk->harga,
                    'foto_url' => $pk->foto_url,
                    'created_at' => $pk->created_at ? $pk->created_at->format('d M Y') : '-',
                    'updated_at' => $pk->updated_at ? $pk->updated_at->format('d M Y') : '-',
                    'jenis_produk' => $pk->jenisProduk,
                    'kecamatan' => $pk->kecamatan,
                ];
            });

        $bidangs = Bidang::with(['subBidang.kategoriProduk.jenisProduk'])->get();
        $jenisProduks = JenisProduk::all();

        $totalKatalog = $katalogs->count();
        $totalStok = $katalogs->sum('stok');
        $rataRataStok = $totalKatalog > 0 ? (int) round($totalStok / $totalKatalog) : 0;

        return Inertia::render('dashboard/ProdukKatalogPage', [
            'katalog' => $katalogs,
            'bidangs' => $bidangs,
            'jenisProduks' => $jenisProduks,
            'stats' => [
                'total_produk_katalog' => $totalKatalog,
                'total_stok' => $totalStok,
                'rata_rata_stok' => $rataRataStok,
            ],
        ]);
    }

    /**
     * Halaman Manajemen Data Siklus Tanam (`/dashboard/siklus-tanam`).
     */
    public function siklusTanam(Request $request): Response|RedirectResponse
    {
        // Kompatibilitas tautan lama: alihkan seksi bibit ke halaman mandiri Data Bibit Pohon.
        if ($request->query('seksi') === 'bibit') {
            return redirect()->route('dashboard.bibit-pohon', $request->except('seksi'));
        }

        /** @var User $user */
        $user = $request->user();

        $query = Penanaman::with(['lahan.user', 'lahan.kecamatan.chapterPasar', 'jenisProduk.kategoriProduk']);

        if ($user->role === 'petani') {
            $query->whereHas('lahan', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        } elseif ($user->role === 'admin_chapter') {
            $query->whereHas('lahan.kecamatan', function ($q) use ($user) {
                $q->where('chapter_pasar_id', $user->chapter_pasar_id);
            });
        }

        $produkList = $query->latest()
            ->get()
            ->map(function (Penanaman $p): array {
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

                $hariTanam = $p->tanggal_tanam ? (int) Carbon::parse($p->tanggal_tanam)->startOfDay()->diffInDays(now()->startOfDay(), false) : null;
                $umurHst = $hariTanam !== null && $hariTanam >= 0 ? "{$hariTanam} HST" : '-';
                $isReady = $progress >= 100 || ($sisaHari !== null && $sisaHari <= 0);

                return [
                    'id' => $p->id,
                    'lahan_id' => $p->lahan_id,
                    'jenis_id' => $p->jenis_id,
                    'nama_jenis' => $p->nama_jenis,
                    'tanggal_tanam' => $p->tanggal_tanam ? Carbon::parse($p->tanggal_tanam)->format('d M Y') : '-',
                    'populasi' => $p->populasi,
                    'progress_tanam' => $progress,
                    'status_stok' => $isReady ? 'Tersedia' : 'Menunggu Panen',
                    'estimasi_panen' => $countdownNormal,
                    'estimasi_panen_compact' => $countdownCompact,
                    'sisa_hari' => $sisaHari,
                    'tgl_panen_estimasi' => $tglPanen ? $tglPanen->format('d M Y') : '-',
                    'umur_hst' => $umurHst,
                    'pola_panen' => $p->polaPanen()?->label() ?? 'Sekali Panen',
                    'lahan' => $p->lahan,
                    'jenis_produk' => $p->jenisProduk,
                ];
            });

        $lahans = $user->role === 'petani'
            ? Lahan::where('user_id', $user->id)->get()
            : Lahan::with(['user', 'kecamatan'])->get();
        $jenisProduks = JenisProduk::with('kategoriProduk')->get();

        $totalSiklus = $produkList->count();
        $siapPanen = $produkList->filter(fn ($p) => $p['progress_tanam'] >= 100 || $p['status_stok'] === 'Tersedia')->count();
        $faseTanam = $produkList->filter(fn ($p) => $p['progress_tanam'] < 100 && $p['status_stok'] !== 'Tersedia')->count();
        $totalPopulasi = $produkList->sum('populasi');

        return Inertia::render('dashboard/SiklusTanamPage', [
            'penanaman' => $produkList,
            'produk' => $produkList,
            'lahans' => $lahans,
            'jenisProduks' => $jenisProduks,
            'stats' => [
                'total_siklus' => $totalSiklus,
                'siap_panen' => $siapPanen,
                'fase_tanam' => $faseTanam,
                'total_populasi' => $totalPopulasi,
            ],
        ]);
    }

    /**
     * Halaman Manajemen Data Petani (`/dashboard/petani`).
     */
    public function petani(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $query = User::with(['chapterPasar', 'lahan'])
            ->where('role', 'petani')
            ->latest();

        if ($user->role === 'admin_chapter') {
            // Petani tanpa chapter tetap milik admin yang membina mereka:
            // pendaftaran berjenjang mengizinkan chapter kosong. Menyaring
            // dengan `=` saja membuang mereka dari daftar padahal namanya
            // tertaut dari drawer lahan.
            $query->where(function ($q) use ($user) {
                $q->where('chapter_pasar_id', $user->chapter_pasar_id)
                    ->orWhereNull('chapter_pasar_id');
            });
        }

        $petaniList = $query
            ->get()
            ->map(function (User $u): array {
                return [
                    'id' => $u->id,
                    'nama' => $u->nama,
                    'email' => $u->email,
                    'kontak' => $u->kontak,
                    'kelompok_tani' => $u->kelompok_tani,
                    'chapter_pasar_id' => $u->chapter_pasar_id,
                    'chapter_pasar' => $u->chapterPasar,
                    'created_at' => $u->created_at ? $u->created_at->translatedFormat('d M Y') : '-',
                ];
            });

        $chapters = $user->role === 'admin_chapter'
            ? ChapterPasar::where('id', $user->chapter_pasar_id)->get()
            : ChapterPasar::all();

        return Inertia::render('dashboard/PetaniPage', [
            'petanis' => $petaniList,
            'chapters' => $chapters,
        ]);
    }

    /**
     * Halaman Manajemen Admin (`/dashboard/admin`).
     */
    public function adminManagement(): Response
    {
        $adminList = User::with('chapterPasar')
            ->whereIn('role', ['super_admin', 'admin_pusat', 'admin_chapter'])
            ->latest()
            ->get()
            ->map(function (User $u): array {
                return [
                    'id' => $u->id,
                    'nama' => $u->nama,
                    'email' => $u->email,
                    'role' => $u->role,
                    'kontak' => $u->kontak,
                    'chapter_pasar_id' => $u->chapter_pasar_id,
                    'chapter_pasar' => $u->chapterPasar,
                    'created_at' => $u->created_at ? $u->created_at->format('d M Y') : '-',
                ];
            });

        $chapters = ChapterPasar::all();

        return Inertia::render('dashboard/ManajemenAdminPage', [
            'admins' => $adminList,
            'chapters' => $chapters,
        ]);
    }

    /**
     * Halaman Pusat Pelaporan / Verifikasi Petani (`/dashboard/pelaporan`).
     */
    public function pusatPelaporan(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $query = Pengajuan::with([
            'user.chapterPasar',
            'disetujuiOleh',
            'laporanPanen.penanaman.jenisProduk',
            'laporanPanen.lahan.kecamatan',
            'laporanTanam.penanaman.jenisProduk',
            'laporanTanam.lahan.kecamatan',
            'laporanBibit.bibitPohon',
            'laporanBibit.lahan.kecamatan',
            'perubahanData',
        ])
            ->latest();

        if ($user->role === 'admin_chapter') {
            $chapterId = $user->chapter_pasar_id;
            $query->where(function ($q) use ($chapterId): void {
                $q->whereHas('laporanPanen.lahan.kecamatan', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                })->orWhereHas('laporanTanam.lahan.kecamatan', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                })->orWhereHas('laporanBibit.lahan.kecamatan', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                })->orWhereHas('user', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                });
            });
        }

        $pengajuanList = $query
            ->get()
            ->map(function (Pengajuan $item): array {
                $tipe = $item->tipe_pengajuan->value;
                $status = $item->status->value;

                return [
                    'id' => $item->id,
                    'user_id' => $item->user_id,
                    'disetujuiOleh' => $item->disetujuiOleh,
                    'tipe_pengajuan' => $tipe,
                    'status' => $status,
                    'resolved_at' => $item->resolved_at ? $item->resolved_at->translatedFormat('d M Y, H:i') : null,
                    'created_at' => $item->created_at ? $item->created_at->translatedFormat('d M Y, H:i') : '-',
                    'user' => $item->user,
                    'disetujui_oleh_user' => $item->disetujuiOleh,
                    'laporan_panen' => $item->laporanPanen,
                    'laporan_tanam' => $item->laporanTanam,
                    'laporan_bibit' => $item->laporanBibit,
                    'perubahan_data' => $item->perubahanData,
                ];
            });

        $chapters = $user->role === 'admin_chapter'
            ? ChapterPasar::where('id', $user->chapter_pasar_id)->get()
            : ChapterPasar::all();

        return Inertia::render('dashboard/PusatPelaporanPage', [
            'pengajuan' => $pengajuanList,
            'chapters' => $chapters,
        ]);
    }

    /**
     * Halaman Manajemen Pesanan (`/dashboard/pesanan`).
     */
    public function pesanan(): Response
    {
        $pesananList = Pesanan::with([
            'pembuat.chapterPasar',
            'detailPesanan.produkKatalog.jenisProduk.kategoriProduk',
            'detailPesanan.produkKatalog.kecamatan.chapterPasar',
        ])
            ->latest()
            ->get();

        $katalogTersedia = ProdukKatalog::with([
            'jenisProduk.kategoriProduk',
            'kecamatan.chapterPasar',
        ])
            ->where('stok', '>', 0)
            ->get();

        $kecamatans = Kecamatan::with('chapterPasar')->orderBy('nama')->get();

        $totalPesanan = $pesananList->count();
        $totalNilaiPesanan = (float) $pesananList->sum(
            fn (Pesanan $item): float => (float) $item->total_harga,
        );

        $totalVolumeKg = 0;
        $totalBibitBatang = 0;

        foreach ($pesananList as $item) {
            foreach ($item->detailPesanan as $detail) {
                $tipe = $detail->produkKatalog?->jenisProduk?->type;
                if ($tipe === TipeJenisProduk::BIBIT_POHON) {
                    $totalBibitBatang += (int) $detail->jumlah;
                } else {
                    $totalVolumeKg += (int) $detail->jumlah;
                }
            }
        }

        return Inertia::render('dashboard/PesananPage', [
            'pesanan' => [
                'data' => $pesananList,
                'total' => $totalPesanan,
            ],
            'katalogTersedia' => $katalogTersedia,
            'kecamatans' => $kecamatans,
            'stats' => [
                'total_pesanan' => $totalPesanan,
                'total_nilai_pesanan' => $totalNilaiPesanan,
                'total_volume_kg' => $totalVolumeKg,
                'total_bibit_batang' => $totalBibitBatang,
                'katalog_siap_pesan' => $katalogTersedia->count(),
            ],
        ]);
    }
}
