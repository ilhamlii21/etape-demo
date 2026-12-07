<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubBidangRequest;
use App\Http\Requests\UpdateSubBidangRequest;
use App\Models\Bidang;
use App\Models\SubBidang;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SubBidangController extends Controller
{
    public function index(): Response
    {
        $subBidang = SubBidang::with(['bidang', 'kategoriProduk.jenisProduk'])
            ->withCount('kategoriProduk')
            ->latest()
            ->get()
            ->map(function (SubBidang $sb): array {
                $kategoriProduk = $sb->kategoriProduk;
                $totalJenis = (int) $kategoriProduk->sum(fn ($kp) => $kp->jenisProduk->count());

                return [
                    'id' => $sb->id,
                    'bidang_id' => $sb->bidang_id,
                    'nama_sub_bidang' => $sb->nama_sub_bidang,
                    'created_at' => $sb->created_at ? $sb->created_at->format('d M Y') : '-',
                    'bidang' => $sb->bidang,
                    'kategori_produk_count' => (int) $sb->kategori_produk_count,
                    'total_kategori' => (int) $sb->kategori_produk_count,
                    'total_jenis' => $totalJenis,
                    'kategori_produk' => $kategoriProduk->map(fn ($kp) => [
                        'id' => $kp->id,
                        'sub_bidang_id' => $kp->sub_bidang_id,
                        'nama_kategori' => $kp->nama_kategori,
                        'total_jenis' => $kp->jenisProduk->count(),
                    ]),
                ];
            });

        $bidangs = Bidang::orderBy('nama_bidang')->get(['id', 'nama_bidang']);

        return Inertia::render('sub-bidang/index', [
            'subBidang' => $subBidang,
            'bidangs' => $bidangs,
            'stats' => [
                'total_sub_bidang' => $subBidang->count(),
                'total_bidang' => $bidangs->count(),
                'total_kategori' => (int) $subBidang->sum('total_kategori'),
                'total_jenis' => (int) $subBidang->sum('total_jenis'),
            ],
        ]);
    }

    public function store(StoreSubBidangRequest $request): RedirectResponse
    {
        SubBidang::create($request->validated());

        return redirect()->back()->with('success', 'Sub Bidang berhasil ditambahkan.');
    }

    public function update(UpdateSubBidangRequest $request, SubBidang $subBidang): RedirectResponse
    {
        $subBidang->update($request->validated());

        return redirect()->back()->with('success', 'Sub Bidang berhasil diperbarui.');
    }

    public function destroy(SubBidang $subBidang): RedirectResponse
    {
        $subBidang->delete();

        return redirect()->back()->with('success', 'Sub Bidang berhasil dihapus.');
    }
}
