<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreBidangRequest;
use App\Http\Requests\UpdateBidangRequest;
use App\Models\Bidang;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class BidangController extends Controller
{
    public function index(): Response
    {
        $bidang = Bidang::with(['subBidang.kategoriProduk.jenisProduk'])
            ->withCount('subBidang')
            ->latest()
            ->get()
            ->map(function (Bidang $b): array {
                $kategoriProduk = $b->subBidang->flatMap(fn ($sb) => $sb->kategoriProduk);
                $totalKategori = $kategoriProduk->count();
                $totalJenis = $kategoriProduk->flatMap(fn ($kp) => $kp->jenisProduk)->count();

                return [
                    'id' => $b->id,
                    'nama_bidang' => $b->nama_bidang,
                    'total_sub_bidang' => (int) $b->sub_bidang_count,
                    'total_kategori' => $totalKategori,
                    'total_jenis' => $totalJenis,
                    'created_at' => $b->created_at ? $b->created_at->format('d M Y') : '-',
                    'sub_bidang' => $b->subBidang,
                ];
            });

        $totalBidang = $bidang->count();
        $totalSubBidang = (int) $bidang->sum('total_sub_bidang');
        $totalKategori = (int) $bidang->sum('total_kategori');
        $totalJenis = (int) $bidang->sum('total_jenis');

        $stats = [
            'total_bidang' => $totalBidang,
            'total_sub_bidang' => $totalSubBidang,
            'total_kategori' => $totalKategori,
            'total_jenis' => $totalJenis,
        ];

        return Inertia::render('bidang/index', [
            'bidang' => $bidang,
            'stats' => $stats,
        ]);
    }

    public function store(StoreBidangRequest $request): RedirectResponse
    {
        Bidang::create($request->validated());

        return redirect()->back()->with('success', 'Bidang berhasil ditambahkan.');
    }

    public function update(UpdateBidangRequest $request, Bidang $bidang): RedirectResponse
    {
        $bidang->update($request->validated());

        return redirect()->back()->with('success', 'Bidang berhasil diperbarui.');
    }

    public function destroy(Bidang $bidang): RedirectResponse
    {
        $bidang->delete();

        return redirect()->back()->with('success', 'Bidang berhasil dihapus.');
    }
}
