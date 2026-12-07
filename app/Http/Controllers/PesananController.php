<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StorePesananRequest;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PesananController extends Controller
{
    /**
     * Menyimpan transaksi pesanan baru dan mengurangi stok produk katalog.
     */
    public function store(StorePesananRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array<int, array{produk_katalog_id: string, jumlah: int}> $items */
        $items = $request->validated('items');

        DB::transaction(function () use ($user, $items): void {
            $totalHarga = 0.0;
            $detailRecords = [];

            foreach ($items as $item) {
                /** @var ProdukKatalog $produk */
                $produk = ProdukKatalog::lockForUpdate()->findOrFail($item['produk_katalog_id']);

                if ($produk->stok < $item['jumlah']) {
                    throw ValidationException::withMessages([
                        'items' => 'Stok produk tidak mencukupi untuk jumlah yang dipesan.',
                    ]);
                }

                $hargaSatuan = (float) $produk->harga;
                $subtotal = $hargaSatuan * $item['jumlah'];
                $totalHarga += $subtotal;

                $produk->decrement('stok', $item['jumlah']);

                $detailRecords[] = [
                    'produk_katalog_id' => $produk->id,
                    'jumlah' => $item['jumlah'],
                    'harga_satuan' => $hargaSatuan,
                ];
            }

            /** @var Pesanan $pesanan */
            $pesanan = Pesanan::create([
                'dibuat_oleh' => $user->id,
                'total_harga' => $totalHarga,
            ]);

            foreach ($detailRecords as $record) {
                $pesanan->detailPesanan()->create($record);
            }
        });

        return redirect()->back()->with('success', 'Pesanan berhasil dibuat.');
    }

    /**
     * Menampilkan rincian pesanan untuk modal frontend.
     */
    public function show(Pesanan $pesanan): JsonResponse
    {
        $pesanan->load([
            'pembuat',
            'detailPesanan.produkKatalog.jenisProduk',
            'detailPesanan.produkKatalog.kecamatan',
        ]);

        return response()->json($pesanan);
    }
}
