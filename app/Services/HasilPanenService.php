<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use App\Enums\TipePengajuan;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HasilPanenService
{
    public function __construct(
        protected FotoService $fotoService,
    ) {}

    /**
     * Membangun query dasar LaporanPanen dengan relasi, scoping peran, dan filter.
     *
     * @param  array<string, mixed>  $filters
     * @return Builder<LaporanPanen>
     */
    public function buildBaseQuery(User $user, array $filters = []): Builder
    {
        /** @var Builder<LaporanPanen> $query */
        $query = LaporanPanen::query()
            ->with([
                'pengajuan.user.chapterPasar',
                'pengajuan.disetujuiOleh',
                'penanaman.jenisProduk.kategoriProduk',
                'lahan.kecamatan.chapterPasar',
                'lahan.user',
                'dicatatOleh',
            ])
            ->untukUser($user);

        // Filter: Status Pengajuan
        $status = $filters['status'] ?? null;
        if (is_string($status) && in_array($status, ['diajukan', 'disetujui', 'ditolak'], true)) {
            $query->whereHas('pengajuan', fn (Builder $q): Builder => $q->where('status', $status));
        }

        // Filter: Sumber Pencatatan
        $sumber = $filters['sumber_pencatatan'] ?? null;
        if (is_string($sumber) && in_array($sumber, ['petani', 'admin'], true)) {
            $query->where('sumber_pencatatan', $sumber);
        }

        // Filter: Chapter Pasar (hanya berlaku jika super_admin atau admin_pusat)
        $chapterId = $filters['chapter_id'] ?? null;
        if (is_string($chapterId) && $chapterId !== '' && in_array($user->role, ['super_admin', 'admin_pusat'], true)) {
            $query->whereHas('penanaman.lahan.kecamatan', fn (Builder $q): Builder => $q->where('chapter_pasar_id', $chapterId));
        }

        // Filter: Kecamatan
        $kecamatanId = $filters['kecamatan_id'] ?? null;
        if (is_string($kecamatanId) && $kecamatanId !== '') {
            $query->whereHas('penanaman.lahan', fn (Builder $q): Builder => $q->where('kecamatan_id', $kecamatanId));
        }

        // Filter: Jenis Produk
        $jenisId = $filters['jenis_id'] ?? null;
        if (is_string($jenisId) && $jenisId !== '') {
            $query->whereHas('penanaman', fn (Builder $q): Builder => $q->where('jenis_id', $jenisId));
        }

        // Filter: Rentang Tanggal
        $tanggalMulai = $filters['tanggal_mulai'] ?? null;
        if (is_string($tanggalMulai) && $tanggalMulai !== '') {
            $query->whereDate('tanggal_laporan', '>=', $tanggalMulai);
        }

        $tanggalSelesai = $filters['tanggal_selesai'] ?? null;
        if (is_string($tanggalSelesai) && $tanggalSelesai !== '') {
            $query->whereDate('tanggal_laporan', '<=', $tanggalSelesai);
        }

        // Filter: Pencarian teks
        $q = $filters['q'] ?? null;
        if (is_string($q) && trim($q) !== '') {
            $search = '%'.trim($q).'%';
            $query->where(function (Builder $b) use ($search): void {
                $b->whereHas('penanaman', fn (Builder $p) => $p->where('nama_jenis', 'like', $search))
                    ->orWhereHas('lahan', fn (Builder $l) => $l->where('nama_lahan', 'like', $search))
                    ->orWhereHas('lahan.user', fn (Builder $u) => $u->where('nama', 'like', $search)->orWhere('email', 'like', $search))
                    ->orWhere('catatan', 'like', $search);
            });
        }

        return $query;
    }

    /**
     * Mengambil data terpaginasi dengan server-side sorting dan pagination.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, LaporanPanen>
     */
    public function getPaginatedData(User $user, array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = $this->buildBaseQuery($user, $filters);

        $sortableColumns = [
            'tanggal_laporan' => 'tanggal_laporan',
            'jumlah_panen' => 'jumlah_panen',
            'created_at' => 'created_at',
        ];

        $sort = $filters['sort'] ?? 'tanggal_laporan';
        $column = $sortableColumns[(string) $sort] ?? 'tanggal_laporan';

        $direction = strtolower((string) ($filters['direction'] ?? 'desc')) === 'asc' ? 'asc' : 'desc';

        $query->orderBy($column, $direction);

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Menghitung statistik KPI hasil panen secara langsung pada basis data.
     *
     * @param  array<string, mixed>  $filters
     * @return array{
     *     total_panen_kg: int,
     *     total_panen_ton: float,
     *     total_laporan: int,
     *     total_disetujui: int,
     *     total_menunggu: int,
     *     total_ditolak: int,
     *     rasio_persetujuan: float|null,
     *     komoditas_terbanyak: array{nama: string, total_kg: int}|null
     * }
     */
    public function getStats(User $user, array $filters = []): array
    {
        // Query tanpa filter status agar statistik status mencerminkan sebaran di bawah filter aktif lainnya
        $statsFilters = $filters;
        unset($statsFilters['status']);

        $baseQuery = $this->buildBaseQuery($user, $statsFilters);

        $totalLaporan = (int) (clone $baseQuery)->count();

        $totalDisetujui = (int) (clone $baseQuery)
            ->whereHas('pengajuan', fn (Builder $q) => $q->where('status', StatusPengajuan::DISETUJUI))
            ->count();

        $totalMenunggu = (int) (clone $baseQuery)
            ->whereHas('pengajuan', fn (Builder $q) => $q->where('status', StatusPengajuan::DIAJUKAN))
            ->count();

        $totalDitolak = (int) (clone $baseQuery)
            ->whereHas('pengajuan', fn (Builder $q) => $q->where('status', StatusPengajuan::DITOLAK))
            ->count();

        // Total kuantitas panen sah (hanya yang berstatus disetujui)
        $totalPanenKg = (int) (clone $baseQuery)
            ->whereHas('pengajuan', fn (Builder $q) => $q->where('status', StatusPengajuan::DISETUJUI))
            ->sum('jumlah_panen');

        $totalPanenTon = $totalPanenKg > 0 ? round($totalPanenKg / 1000, 1) : 0.0;

        // Rasio persetujuan: disetujui / (disetujui + ditolak) * 100%
        $totalSelesaiVerifikasi = $totalDisetujui + $totalDitolak;
        $rasioPersetujuan = $totalSelesaiVerifikasi > 0
            ? round(($totalDisetujui / $totalSelesaiVerifikasi) * 100, 1)
            : null;

        // Komoditas unggulan: jenis produk dengan akumulasi kuantitas panen disetujui terbanyak
        $topKomoditasQuery = (clone $baseQuery)
            ->whereHas('pengajuan', fn (Builder $q) => $q->where('status', StatusPengajuan::DISETUJUI))
            ->join('penanaman', 'laporan_panen.penanaman_id', '=', 'penanaman.id')
            ->select('penanaman.nama_jenis', DB::raw('SUM(laporan_panen.jumlah_panen) as total_kg'))
            ->groupBy('penanaman.nama_jenis')
            ->orderByDesc('total_kg')
            ->first();

        $topKomoditas = null;
        if ($topKomoditasQuery !== null) {
            $namaJenis = (string) $topKomoditasQuery->getAttribute('nama_jenis');
            $totalKg = (int) $topKomoditasQuery->getAttribute('total_kg');
            if ($namaJenis !== '') {
                $topKomoditas = [
                    'nama' => $namaJenis,
                    'total_kg' => $totalKg,
                ];
            }
        }

        return [
            'total_panen_kg' => $totalPanenKg,
            'total_panen_ton' => $totalPanenTon,
            'total_laporan' => $totalLaporan,
            'total_disetujui' => $totalDisetujui,
            'total_menunggu' => $totalMenunggu,
            'total_ditolak' => $totalDitolak,
            'rasio_persetujuan' => $rasioPersetujuan,
            'komoditas_terbanyak' => $topKomoditas,
        ];
    }

    /**
     * Menyimpan hasil panen manual oleh Admin (langsung berstatus disetujui).
     *
     * @param  array<string, mixed>  $data
     */
    public function storeManual(User $admin, array $data, ?UploadedFile $fotoFile = null): LaporanPanen
    {
        /** @var string $penanamanId */
        $penanamanId = $data['penanaman_id'];
        /** @var string $petaniId */
        $petaniId = $data['petani_id'];
        /** @var string $tanggalLaporan */
        $tanggalLaporan = $data['tanggal_laporan'];
        /** @var int $jumlahPanen */
        $jumlahPanen = (int) $data['jumlah_panen'];
        /** @var string|null $catatan */
        $catatan = $data['catatan'] ?? null;

        $penanaman = Penanaman::findOrFail($penanamanId);
        // Invariant: LaporanPanen.lahan_id selalu sama dengan penanaman.lahan_id
        $lahanId = $penanaman->lahan_id;

        $fotoUrl = null;
        if ($fotoFile instanceof UploadedFile) {
            $fotoUrl = $this->fotoService->simpan($fotoFile, 'laporan-panen', 'panen-'.Str::uuid());
        }

        return DB::transaction(function () use ($admin, $petaniId, $penanamanId, $lahanId, $tanggalLaporan, $jumlahPanen, $fotoUrl, $catatan): LaporanPanen {
            // 1. Buat record Pengajuan berstatus langsung 'disetujui'
            $pengajuan = Pengajuan::create([
                'user_id' => $petaniId,
                'disetujuiOleh' => $admin->id,
                'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
                'status' => StatusPengajuan::DISETUJUI,
                'resolved_at' => now(),
            ]);

            // 2. Buat record LaporanPanen
            return LaporanPanen::create([
                'pengajuan_id' => $pengajuan->id,
                'penanaman_id' => $penanamanId,
                'lahan_id' => $lahanId,
                'tanggal_laporan' => $tanggalLaporan,
                'jumlah_panen' => $jumlahPanen,
                'foto_url' => $fotoUrl,
                'catatan' => $catatan,
                'sumber_pencatatan' => SumberPencatatan::ADMIN,
                'dicatat_oleh' => $admin->id,
            ]);
        });
    }

    /**
     * Mengalirkan ekspor CSV dari seluruh baris data yang memenuhi filter aktif (dengan proteksi formula injection).
     *
     * @param  array<string, mixed>  $filters
     */
    public function streamCsvExport(User $user, array $filters = []): StreamedResponse
    {
        $query = $this->buildBaseQuery($user, $filters)->orderBy('tanggal_laporan', 'desc');

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="data_hasil_panen_'.date('Ymd_His').'.csv"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        $sanitize = function (?string $val): string {
            if ($val === null || $val === '') {
                return '';
            }
            // Proteksi CSV Formula Injection
            if (preg_match('/^[\=\+\-\@\t\r]/', $val)) {
                return "'".$val;
            }

            return $val;
        };

        return response()->streamDownload(function () use ($query, $sanitize): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM agar Excel dapat mengenali aksen dan karakter Indonesia secara otomatis
            fwrite($handle, "\xEF\xBB\xBF");

            // Header Kolom CSV Baku (mengikuti kamus kosakata)
            fputcsv($handle, [
                'Tanggal Panen',
                'Petani Mitra',
                'Kontak Petani',
                'Kelompok Tani',
                'Jenis Produk',
                'Lokasi Lahan',
                'Kecamatan',
                'Chapter Pasar',
                'Kuantitas Panen (Kg)',
                'Sumber Pencatatan',
                'Status Verifikasi',
                'Dicatat Oleh',
                'Tanggal Diverifikasi',
                'Catatan',
            ]);

            $query->chunk(200, function ($records) use ($handle, $sanitize): void {
                /** @var LaporanPanen $item */
                foreach ($records as $item) {
                    $petani = $item->lahan ? $item->lahan->user : ($item->pengajuan ? $item->pengajuan->user : null);
                    $kecamatan = $item->lahan ? $item->lahan->kecamatan : null;
                    $chapter = $kecamatan ? $kecamatan->chapterPasar : null;
                    $dicatatOleh = $item->dicatatOleh ? $item->dicatatOleh->nama : ($item->sumber_pencatatan === SumberPencatatan::ADMIN ? 'Admin' : 'Petani');
                    $resolvedAt = $item->pengajuan && $item->pengajuan->resolved_at ? Carbon::parse($item->pengajuan->resolved_at)->translatedFormat('d M Y, H:i') : '-';

                    fputcsv($handle, [
                        $item->tanggal_laporan ? Carbon::parse($item->tanggal_laporan)->translatedFormat('d M Y') : '-',
                        $sanitize($petani ? $petani->nama : '-'),
                        $sanitize($petani ? $petani->kontak : '-'),
                        $sanitize($petani ? $petani->kelompok_tani : '-'),
                        $sanitize($item->penanaman ? $item->penanaman->nama_jenis : '-'),
                        $sanitize($item->lahan ? ($item->lahan->nama_lahan ?? ($kecamatan ? "Lahan {$kecamatan->nama}" : 'Lahan')) : '-'),
                        $sanitize($kecamatan ? $kecamatan->nama : '-'),
                        $sanitize($chapter ? $chapter->nama : '-'),
                        (string) $item->jumlah_panen,
                        $item->sumber_pencatatan->label(),
                        $item->pengajuan ? $item->pengajuan->status->label() : 'Disetujui',
                        $sanitize($dicatatOleh),
                        $resolvedAt,
                        $sanitize($item->catatan ?? ''),
                    ]);
                }
            });

            fclose($handle);
        }, 'data_hasil_panen_'.date('Ymd_His').'.csv', $headers);
    }

    /**
     * Mengambil data master untuk dropdown filter dan form input manual bertingkat.
     *
     * @return array{
     *     chapters: Collection<int, ChapterPasar>,
     *     kecamatans: Collection<int, Kecamatan>,
     *     jenisProduks: Collection<int, JenisProduk>,
     *     petanis: array<int, array<string, mixed>>
     * }
     */
    public function getMasterData(User $user): array
    {
        $chapters = match ($user->role) {
            'super_admin', 'admin_pusat' => ChapterPasar::all(),
            'admin_chapter' => ChapterPasar::where('id', $user->chapter_pasar_id)->get(),
            default => new Collection,
        };

        $kecamatans = match ($user->role) {
            'super_admin', 'admin_pusat' => Kecamatan::with('chapterPasar')->get(),
            'admin_chapter' => Kecamatan::where('chapter_pasar_id', $user->chapter_pasar_id)->with('chapterPasar')->get(),
            default => new Collection,
        };

        $jenisProduks = JenisProduk::with('kategoriProduk')->get();

        // Data Petani bertingkat (Petani -> Lahan -> Penanaman) khusus form input manual Admin
        $petanis = [];
        if (in_array($user->role, ['super_admin', 'admin_pusat', 'admin_chapter'], true)) {
            $petaniQuery = User::where('role', 'petani')
                ->with(['lahan.penanaman.jenisProduk', 'lahan.kecamatan']);

            if ($user->role === 'admin_chapter') {
                $petaniQuery->where('chapter_pasar_id', $user->chapter_pasar_id);
            }

            $petanis = $petaniQuery->get()->map(function (User $p): array {
                return [
                    'id' => $p->id,
                    'nama' => $p->nama,
                    'kelompok_tani' => $p->kelompok_tani,
                    'lahans' => $p->lahan->map(function (Lahan $l): array {
                        return [
                            'id' => $l->id,
                            'nama_lahan' => $l->nama_lahan ?? "Lahan {$l->kecamatan?->nama}",
                            'kecamatan' => $l->kecamatan?->nama,
                            'penanaman' => $l->penanaman->map(function (Penanaman $t): array {
                                return [
                                    'id' => $t->id,
                                    'nama_jenis' => $t->nama_jenis,
                                    'tanggal_tanam' => $t->tanggal_tanam ? Carbon::parse($t->tanggal_tanam)->translatedFormat('d M Y') : '-',
                                ];
                            })->values()->toArray(),
                        ];
                    })->values()->toArray(),
                ];
            })->values()->toArray();
        }

        return [
            'chapters' => $chapters,
            'kecamatans' => $kecamatans,
            'jenisProduks' => $jenisProduks,
            'petanis' => $petanis,
        ];
    }
}
