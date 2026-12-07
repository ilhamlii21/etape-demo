<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\TipeJenisProduk;
use App\Http\Requests\StoreProdukKatalogRequest;
use App\Http\Requests\UpdateProdukKatalogRequest;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\ProdukKatalog;
use App\Models\User;
use App\Services\FotoService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class KatalogProdukController extends Controller
{
    /**
     * Nilai parameter saring yang sah (KAMUS_KOSAKATA.md Bab 16).
     * Validasi bentuk saja tanpa `exists`: id kedaluwarsa cukup menghasilkan
     * hasil kosong, bukan memantulkan pengunjung ke halaman lain.
     */
    private const ATURAN_SARING = [
        'chapter_pasar_id' => ['nullable', 'string', 'uuid'],
        'kecamatan_id' => ['nullable', 'string', 'uuid'],
        'bidang_id' => ['nullable', 'string', 'uuid'],
        'sub_bidang_id' => ['nullable', 'string', 'uuid'],
        'kategori_produk_id' => ['nullable', 'string', 'uuid'],
        'jenis_id' => ['nullable', 'string', 'uuid'],
        'search' => ['nullable', 'string', 'max:100'],
        'sort' => ['nullable', 'string', 'in:stok_asc,stok_desc'],
        'view' => ['nullable', 'string', 'in:grid,list'],
        'per_page' => ['nullable', 'integer', 'in:12,24,48'],
    ];

    /** Parameter yang dikembalikan ke halaman sebagai `filters`. */
    private const KUNCI_FILTER = [
        'chapter_pasar_id',
        'kecamatan_id',
        'bidang_id',
        'sub_bidang_id',
        'kategori_produk_id',
        'jenis_id',
        'search',
        'sort',
        'view',
        'per_page',
    ];

    /**
     * Halaman beranda publik dengan etalase produk unggulan (stok terbesar).
     */
    public function beranda(): Response
    {
        $produkUnggulan = ProdukKatalog::with([
            'jenisProduk.kategoriProduk',
            'kecamatan.chapterPasar',
        ])
            ->orderByDesc('stok')
            ->limit(4)
            ->get()
            ->each(fn (ProdukKatalog $item) => $item->makeHidden('harga'));

        $stats = [
            'total_petani' => User::where('role', 'petani')->count(),
            'total_panen_raya' => LaporanPanen::whereHas('pengajuan', fn ($q) => $q->where('status', StatusPengajuan::DISETUJUI))->count(),
        ];

        return Inertia::render('welcome', [
            'produkUnggulan' => $produkUnggulan,
            'stats' => $stats,
        ]);
    }

    public function index(Request $request): Response
    {
        $saring = $request->validate(self::ATURAN_SARING);
        $nilai = fn (string $kunci): ?string => $saring[$kunci] ?? null;

        $query = ProdukKatalog::with([
            'jenisProduk.kategoriProduk.subBidang.bidang',
            'kecamatan.chapterPasar',
        ]);

        if ($nilai('chapter_pasar_id')) {
            $query->whereHas('kecamatan', function ($q) use ($nilai) {
                $q->where('chapter_pasar_id', $nilai('chapter_pasar_id'));
            });
        }

        if ($nilai('kecamatan_id')) {
            $query->where('kecamatan_id', $nilai('kecamatan_id'));
        }

        if ($nilai('bidang_id')) {
            $query->whereHas('jenisProduk.kategoriProduk.subBidang', function ($q) use ($nilai) {
                $q->where('bidang_id', $nilai('bidang_id'));
            });
        }

        if ($nilai('sub_bidang_id')) {
            $query->whereHas('jenisProduk.kategoriProduk', function ($q) use ($nilai) {
                $q->where('sub_bidang_id', $nilai('sub_bidang_id'));
            });
        }

        if ($nilai('kategori_produk_id')) {
            $query->whereHas('jenisProduk', function ($q) use ($nilai) {
                $q->where('kategori_produk_id', $nilai('kategori_produk_id'));
            });
        }

        if ($nilai('jenis_id')) {
            $query->where('jenis_id', $nilai('jenis_id'));
        }

        if ($nilai('search')) {
            $cari = $nilai('search');
            $query->whereHas('jenisProduk', function ($jq) use ($cari) {
                $jq->where('nama_jenis', 'like', "%{$cari}%");
            });
        }

        match ($nilai('sort')) {
            'stok_asc' => $query->orderBy('stok')->orderByDesc('created_at'),
            'stok_desc' => $query->orderByDesc('stok')->orderByDesc('created_at'),
            default => $query->latest(),
        };

        // Dihitung pada klon sebelum paginasi: angka ringkasan tetap
        // menggambarkan seluruh hasil saring, bukan sepotong halaman yang
        // sedang tampil. `reorder()` wajib — `ORDER BY` pada kueri agregat
        // tanpa `GROUP BY` ditolak MySQL di mode `ONLY_FULL_GROUP_BY`.
        $ringkasan = [
            'totalJenisProduk' => (clone $query)->reorder()->distinct()->count('jenis_id'),
            'totalChapterPasar' => (clone $query)
                ->reorder()
                ->join('kecamatan', 'kecamatan.id', '=', 'produk_katalog.kecamatan_id')
                ->distinct()
                ->count('kecamatan.chapter_pasar_id'),
            'totalKecamatan' => (clone $query)
                ->reorder()
                ->whereNotNull('kecamatan_id')
                ->distinct()
                ->count('kecamatan_id'),
        ];

        $perHalaman = (int) ($nilai('per_page') ?? 24);
        $halaman = $query->paginate($perHalaman)->withQueryString();
        $halaman->through(fn (ProdukKatalog $item) => $item->makeHidden('harga'));

        $chapterPasar = ChapterPasar::with(['kecamatan' => function ($q) {
            $q->orderBy('nama');
        }])->orderBy('nama')->get();

        // Hanya sampai Kategori Produk: katalog publik menyaring sampai tingkat
        // itu, dan menyeret seluruh Jenis Produk ke setiap permintaan halaman
        // membuat muatan membengkak tanpa dipakai.
        $bidang = Bidang::with('subBidang.kategoriProduk')->orderBy('nama_bidang')->get();

        return Inertia::render('katalog/index', [
            'produk' => $halaman->items(),
            'pagination' => [
                'total' => $halaman->total(),
                'perHalaman' => $halaman->perPage(),
                'halamanSekarang' => $halaman->currentPage(),
                'halamanTerakhir' => $halaman->lastPage(),
            ],
            'ringkasan' => [
                'totalProduk' => $halaman->total(),
                ...$ringkasan,
            ],
            'chapterPasar' => $chapterPasar,
            'bidang' => $bidang,
            'filters' => $request->only(self::KUNCI_FILTER),
        ]);
    }

    public function show(ProdukKatalog $produkKatalog): Response
    {
        $produkKatalog->load([
            'jenisProduk.kategoriProduk.subBidang.bidang',
            'kecamatan.chapterPasar',
        ]);
        $produkKatalog->makeHidden('harga');

        $panenTerdekat = $this->hitungPanenTerdekat($produkKatalog);
        $produkDaerahLain = $this->ambilProdukDaerahLain($produkKatalog);

        // Jenis produk lain pada kategori yang sama, untuk blok "Jenis Produk Lain".
        $kategoriId = $produkKatalog->jenisProduk?->kategori_produk_id;

        $terkait = $kategoriId === null
            ? collect()
            : ProdukKatalog::with([
                'jenisProduk.kategoriProduk.subBidang.bidang',
                'kecamatan.chapterPasar',
            ])
                ->whereKeyNot($produkKatalog->getKey())
                ->where('jenis_id', '!=', $produkKatalog->jenis_id)
                ->whereHas('jenisProduk', function ($q) use ($kategoriId) {
                    $q->where('kategori_produk_id', $kategoriId);
                })
                ->orderByDesc('stok')
                ->limit(4)
                ->get()
                ->each(fn (ProdukKatalog $item) => $item->makeHidden('harga'));

        return Inertia::render('katalog/show', [
            'produk' => $produkKatalog->toArray(),
            'panenTerdekat' => $panenTerdekat,
            'produkDaerahLain' => $produkDaerahLain->map(fn (ProdukKatalog $item) => $item->toArray())->values(),
            'terkait' => $terkait->map(fn (ProdukKatalog $item) => $item->toArray())->values(),
        ]);
    }

    /**
     * Produk katalog dengan Jenis Produk sama dari Kecamatan atau Chapter Pasar berbeda.
     *
     * @return Collection<int, ProdukKatalog>
     */
    private function ambilProdukDaerahLain(ProdukKatalog $produkKatalog): Collection
    {
        $query = ProdukKatalog::with([
            'jenisProduk.kategoriProduk.subBidang.bidang',
            'kecamatan.chapterPasar',
        ])
            ->whereKeyNot($produkKatalog->getKey())
            ->where('jenis_id', $produkKatalog->jenis_id)
            ->whereNotNull('kecamatan_id');

        if ($produkKatalog->kecamatan_id !== null) {
            $query->where('kecamatan_id', '!=', $produkKatalog->kecamatan_id);
        }

        return $query
            ->orderByDesc('stok')
            ->limit(4)
            ->get()
            ->each(fn (ProdukKatalog $item) => $item->makeHidden('harga'));
    }

    /**
     * Hitung estimasi tanggal panen terdekat dari siklus tanam aktif (disetujui)
     * yang sesuai dengan Jenis Produk (dan Kecamatan produk bila tersedia).
     *
     * @return array{tanggal: string, sisa_hari: int}|null
     */
    private function hitungPanenTerdekat(ProdukKatalog $produkKatalog): ?array
    {
        $jenisProduk = $produkKatalog->jenisProduk;

        if ($jenisProduk === null || $jenisProduk->type === TipeJenisProduk::BIBIT_POHON) {
            return null;
        }

        $query = Penanaman::query()
            ->where('jenis_id', $produkKatalog->jenis_id)
            ->where('status', StatusPenanaman::DISETUJUI)
            ->whereNotNull('tanggal_tanam');

        if ($produkKatalog->kecamatan_id !== null) {
            $kecamatanId = $produkKatalog->kecamatan_id;
            $query->whereHas('lahan', function (Builder $q) use ($kecamatanId): void {
                /** @var Builder<Lahan> $q */
                $q->where('kecamatan_id', $kecamatanId);
            });
        }

        $hariIni = Carbon::now()->startOfDay();
        $tanggalTerdekat = null;

        foreach ($query->get() as $penanaman) {
            $penanaman->setRelation('jenisProduk', $jenisProduk);
            $estimasi = $penanaman->estimasiTanggalPanenBerikutnya($hariIni);

            if ($estimasi === null) {
                continue;
            }

            $estimasiHari = $estimasi->copy()->startOfDay();

            if ($estimasiHari->lessThan($hariIni)) {
                continue;
            }

            if ($tanggalTerdekat === null || $estimasiHari->lessThan($tanggalTerdekat)) {
                $tanggalTerdekat = $estimasiHari;
            }
        }

        if ($tanggalTerdekat === null) {
            return null;
        }

        return [
            'tanggal' => $tanggalTerdekat->toDateString(),
            'sisa_hari' => (int) $hariIni->diffInDays($tanggalTerdekat, false),
        ];
    }

    public function store(StoreProdukKatalogRequest $request, FotoService $fotoService): RedirectResponse
    {
        $validated = $request->validated();
        $fotoFile = $request->file('foto');
        unset($validated['foto']);

        $produkKatalog = ProdukKatalog::create($validated);

        if ($fotoFile instanceof UploadedFile) {
            $produkKatalog->foto_url = $fotoService->simpan(
                $fotoFile,
                folder: "produk-katalog/{$produkKatalog->id}",
                nama: 'foto',
            );
            $produkKatalog->save();
        }

        return redirect()->back()->with('success', 'Produk katalog berhasil ditambahkan.');
    }

    public function update(UpdateProdukKatalogRequest $request, ProdukKatalog $produkKatalog): RedirectResponse
    {
        $produkKatalog->update($request->validated());

        return redirect()->back()->with('success', 'Produk katalog berhasil diperbarui.');
    }

    /**
     * Mengunggah atau mengganti foto Produk Katalog.
     */
    public function uploadFoto(Request $request, ProdukKatalog $produkKatalog, FotoService $fotoService): RedirectResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('foto');

        $produkKatalog->foto_url = $fotoService->ganti(
            $file,
            folder: "produk-katalog/{$produkKatalog->id}",
            nama: 'foto',
            urlLama: $produkKatalog->foto_url,
        );
        $produkKatalog->save();

        return redirect()->back()->with('success', 'Foto produk katalog berhasil diperbarui.');
    }

    /**
     * Menghapus foto Produk Katalog.
     */
    public function hapusFoto(ProdukKatalog $produkKatalog, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($produkKatalog->foto_url);
        $produkKatalog->foto_url = null;
        $produkKatalog->save();

        return redirect()->back()->with('success', 'Foto produk katalog berhasil dihapus.');
    }

    /**
     * Menghapus Produk Katalog beserta fotonya dari disk.
     */
    public function destroy(ProdukKatalog $produkKatalog, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($produkKatalog->foto_url);
        $produkKatalog->delete();

        return redirect()->back()->with('success', 'Produk katalog berhasil dihapus.');
    }
}
