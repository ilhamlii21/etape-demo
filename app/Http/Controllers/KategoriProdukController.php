<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Enums\TipeJenisProduk;
use App\Http\Requests\StoreKategoriProdukRequest;
use App\Http\Requests\UpdateKategoriProdukRequest;
use App\Models\Bidang;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\SubBidang;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class KategoriProdukController extends Controller
{
    public function index(): Response
    {
        $kategoriProduk = KategoriProduk::with([
            'subBidang.bidang',
            'jenisProduk' => function (HasMany $query): void {
                $query
                    ->withCount(['penanaman as total_siklus_aktif' => function (Builder $q): void {
                        $q->where('status', StatusPenanaman::DISETUJUI);
                    }])
                    ->withCount('produkKatalog as total_produk_katalog')
                    ->orderBy('nama_jenis');
            },
        ])
            ->withCount('jenisProduk')
            ->latest()
            ->get()
            ->map(function (KategoriProduk $kp): array {
                $jenisList = $kp->jenisProduk;
                $totalJenis = (int) $kp->getAttribute('jenis_produk_count');
                $totalTanaman = $jenisList->where('type', TipeJenisProduk::TANAMAN)->count();
                $totalBibit = $jenisList->where('type', TipeJenisProduk::BIBIT_POHON)->count();
                $totalSiklusAktif = (int) $jenisList->sum(
                    fn (JenisProduk $jp): int => (int) $jp->getAttribute('total_siklus_aktif')
                );
                $totalJenisBerproduksi = $jenisList->filter(
                    fn (JenisProduk $jp): bool => (int) $jp->getAttribute('total_siklus_aktif') > 0
                )->count();
                $totalProdukKatalog = (int) $jenisList->sum(
                    fn (JenisProduk $jp): int => (int) $jp->getAttribute('total_produk_katalog')
                );

                $durasiList = $jenisList
                    ->where('type', TipeJenisProduk::TANAMAN)
                    ->pluck('durasi_panen_hari')
                    ->filter(fn (mixed $v): bool => is_int($v) && $v > 0)
                    ->values();

                return [
                    'id' => $kp->id,
                    'sub_bidang_id' => $kp->sub_bidang_id,
                    'nama_kategori' => $kp->nama_kategori,
                    'created_at' => $kp->created_at ? $kp->created_at->format('d M Y') : '-',
                    'sub_bidang' => $kp->subBidang,
                    'jenis_produk_count' => $totalJenis,
                    'total_jenis' => $totalJenis,
                    'total_tanaman' => $totalTanaman,
                    'total_bibit' => $totalBibit,
                    'total_siklus_aktif' => $totalSiklusAktif,
                    'total_jenis_berproduksi' => $totalJenisBerproduksi,
                    'total_produk_katalog' => $totalProdukKatalog,
                    'rata_durasi_hari' => $durasiList->isNotEmpty() ? (int) round((float) $durasiList->avg()) : null,
                    'min_durasi_hari' => $durasiList->isNotEmpty() ? (int) $durasiList->min() : null,
                    'max_durasi_hari' => $durasiList->isNotEmpty() ? (int) $durasiList->max() : null,
                    'jenis_produk' => $jenisList->map(fn (JenisProduk $jp): array => [
                        'id' => $jp->id,
                        'kategori_produk_id' => $jp->kategori_produk_id,
                        'nama_jenis' => $jp->nama_jenis,
                        'type' => $jp->type->value,
                        'durasi_panen_hari' => $jp->durasi_panen_hari,
                        'pola_panen' => $jp->pola_panen?->value,
                        'metode_perbanyakan' => $jp->metode_perbanyakan?->value,
                        'total_siklus_aktif' => (int) $jp->getAttribute('total_siklus_aktif'),
                        'total_produk_katalog' => (int) $jp->getAttribute('total_produk_katalog'),
                    ])->values(),
                ];
            });

        $subBidang = SubBidang::with('bidang:id,nama_bidang')
            ->orderBy('nama_sub_bidang')
            ->get(['id', 'bidang_id', 'nama_sub_bidang']);

        $bidangs = Bidang::orderBy('nama_bidang')->get(['id', 'nama_bidang']);

        return Inertia::render('kategori-produk/index', [
            'kategoriProduk' => $kategoriProduk,
            'subBidang' => $subBidang,
            'bidangs' => $bidangs,
            'stats' => [
                'total_kategori' => $kategoriProduk->count(),
                'total_sub_bidang' => $subBidang->count(),
                'total_jenis' => (int) $kategoriProduk->sum('total_jenis'),
                'total_siklus_aktif' => (int) $kategoriProduk->sum('total_siklus_aktif'),
                'total_produk_katalog' => (int) $kategoriProduk->sum('total_produk_katalog'),
                'total_tanpa_jenis' => $kategoriProduk->where('total_jenis', 0)->count(),
            ],
        ]);
    }

    public function store(StoreKategoriProdukRequest $request): RedirectResponse
    {
        KategoriProduk::create($request->validated());

        return redirect()->back()->with('success', 'Kategori Produk berhasil ditambahkan.');
    }

    public function update(UpdateKategoriProdukRequest $request, KategoriProduk $kategoriProduk): RedirectResponse
    {
        $kategoriProduk->update($request->validated());

        return redirect()->back()->with('success', 'Kategori Produk berhasil diperbarui.');
    }

    public function destroy(KategoriProduk $kategoriProduk): RedirectResponse
    {
        $kategoriProduk->delete();

        return redirect()->back()->with('success', 'Kategori Produk berhasil dihapus.');
    }
}
