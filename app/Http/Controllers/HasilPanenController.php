<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreHasilPanenManualRequest;
use App\Models\LaporanPanen;
use App\Models\User;
use App\Services\HasilPanenService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HasilPanenController extends Controller
{
    public function __construct(
        protected HasilPanenService $hasilPanenService,
    ) {}

    /**
     * Menampilkan halaman Data Hasil Panen dengan filter, pencarian, dan statistik.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array<string, mixed> $filters */
        $filters = $request->only([
            'status',
            'sumber_pencatatan',
            'chapter_id',
            'kecamatan_id',
            'jenis_id',
            'tanggal_mulai',
            'tanggal_selesai',
            'q',
            'sort',
            'direction',
        ]);

        $paginator = $this->hasilPanenService->getPaginatedData($user, $filters, 10);
        $stats = $this->hasilPanenService->getStats($user, $filters);
        $master = $this->hasilPanenService->getMasterData($user);

        $transformedItems = $paginator->getCollection()->map(function (LaporanPanen $item): array {
            $petani = $item->lahan ? $item->lahan->user : ($item->pengajuan ? $item->pengajuan->user : null);
            $kecamatan = $item->lahan ? $item->lahan->kecamatan : null;
            $chapter = $kecamatan ? $kecamatan->chapterPasar : null;
            $penanaman = $item->penanaman;
            $jenisProduk = $penanaman ? $penanaman->jenisProduk : null;
            $pengajuan = $item->pengajuan;

            /** @var User|null $verifikator */
            $verifikator = $pengajuan && $pengajuan->relationLoaded('disetujuiOleh') ? $pengajuan->getRelation('disetujuiOleh') : null;

            $statusValue = $pengajuan
                ? $pengajuan->status->value
                : 'disetujui';

            $statusLabel = $pengajuan
                ? $pengajuan->status->label()
                : 'Disetujui';

            $sumberValue = $item->sumber_pencatatan->value;
            $sumberLabel = $item->sumber_pencatatan->label();

            return [
                'id' => $item->id,
                'pengajuan_id' => $item->pengajuan_id,
                'penanaman_id' => $item->penanaman_id,
                'lahan_id' => $item->lahan_id,
                'tanggal_laporan' => $item->tanggal_laporan ? Carbon::parse($item->tanggal_laporan)->translatedFormat('d M Y') : '-',
                'tanggal_laporan_raw' => $item->tanggal_laporan ? Carbon::parse($item->tanggal_laporan)->toDateString() : null,
                'jumlah_panen' => $item->jumlah_panen,
                'foto_url' => $item->foto_url,
                'catatan' => $item->catatan,
                'sumber_pencatatan' => $sumberValue,
                'sumber_pencatatan_label' => $sumberLabel,
                'created_at' => $item->created_at ? Carbon::parse($item->created_at)->translatedFormat('d M Y, H:i') : '-',
                'status' => $statusValue,
                'status_label' => $statusLabel,
                'petani' => $petani ? [
                    'id' => $petani->id,
                    'nama' => $petani->nama,
                    'email' => $petani->email,
                    'kontak' => $petani->kontak,
                    'kelompok_tani' => $petani->kelompok_tani,
                ] : null,
                'jenis_produk' => $jenisProduk ? [
                    'id' => $jenisProduk->id,
                    'nama_jenis' => $jenisProduk->nama_jenis,
                    'kategori' => $jenisProduk->kategoriProduk?->nama_kategori,
                ] : ($penanaman ? [
                    'id' => $penanaman->jenis_id,
                    'nama_jenis' => $penanaman->nama_jenis,
                    'kategori' => null,
                ] : null),
                'lahan' => $item->lahan ? [
                    'id' => $item->lahan->id,
                    'nama_lahan' => $item->lahan->nama_lahan ?? ($kecamatan ? "Lahan {$kecamatan->nama}" : 'Lahan'),
                    'luas_lahan' => $item->lahan->luas_lahan,
                    'kecamatan' => $kecamatan ? $kecamatan->nama : '-',
                    'chapter_pasar' => $chapter ? $chapter->nama : '-',
                ] : null,
                'penanaman' => $penanaman ? [
                    'id' => $penanaman->id,
                    'tanggal_tanam' => $penanaman->tanggal_tanam ? Carbon::parse($penanaman->tanggal_tanam)->translatedFormat('d M Y') : '-',
                    'populasi' => $penanaman->populasi,
                ] : null,
                'verifikator' => $verifikator ? [
                    'id' => $verifikator->id,
                    'nama' => $verifikator->nama,
                    'resolved_at' => $pengajuan && $pengajuan->resolved_at ? Carbon::parse($pengajuan->resolved_at)->translatedFormat('d M Y, H:i') : null,
                ] : null,
                'dicatat_oleh_user' => $item->dicatatOleh ? [
                    'id' => $item->dicatatOleh->id,
                    'nama' => $item->dicatatOleh->nama,
                ] : null,
            ];
        });

        return Inertia::render('dashboard/HasilPanenPage', [
            'hasilPanen' => [
                'data' => $transformedItems->values()->toArray(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'stats' => $stats,
            'filters' => $filters,
            'chapters' => $master['chapters'],
            'kecamatans' => $master['kecamatans'],
            'jenisProduks' => $master['jenisProduks'],
            'petanis' => $master['petanis'],
        ]);
    }

    /**
     * Memproses pencatatan hasil panen manual oleh Admin (langsung berstatus disetujui).
     */
    public function store(StoreHasilPanenManualRequest $request): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var array<string, mixed> $validated */
        $validated = $request->validated();

        $fotoFile = $request->file('foto');
        if (! ($fotoFile instanceof UploadedFile)) {
            $fotoFile = null;
        }

        $this->hasilPanenService->storeManual($admin, $validated, $fotoFile);

        return redirect()->route('dashboard.hasil-panen')->with('success', 'Hasil panen berhasil dicatat dan langsung berstatus disetujui.');
    }

    /**
     * Mengalirkan berkas ekspor CSV berdasarkan filter aktif.
     */
    public function export(Request $request): StreamedResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array<string, mixed> $filters */
        $filters = $request->only([
            'status',
            'sumber_pencatatan',
            'chapter_id',
            'kecamatan_id',
            'jenis_id',
            'tanggal_mulai',
            'tanggal_selesai',
            'q',
        ]);

        return $this->hasilPanenService->streamCsvExport($user, $filters);
    }
}
