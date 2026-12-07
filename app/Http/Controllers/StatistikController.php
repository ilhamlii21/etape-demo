<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StatistikRequest;
use App\Services\StatistikPublikService;
use Inertia\Inertia;
use Inertia\Response;

class StatistikController extends Controller
{
    public function __construct(private readonly StatistikPublikService $statistik) {}

    /**
     * Halaman statistik publik kabupaten (ringkasan angka + 10 jenis produk teratas).
     *
     * Parameter `tahun` dan `bulan` (KAMUS_KOSAKATA.md Bab 16) dinormalisasi oleh
     * StatistikRequest: nilai kosong atau tidak sah jatuh ke tahun/bulan berjalan.
     */
    public function index(StatistikRequest $request): Response
    {
        $tahun = $request->tahunEfektif();
        $bulan = $request->bulanEfektif();

        return Inertia::render('statistik/index', [
            'ringkasan' => $this->statistik->ringkasan($tahun),
            'jenisProdukTeratas' => $this->statistik->jenisProdukTeratas($tahun, $bulan),
            'filters' => [
                'tahun' => $tahun,
                'bulan' => $bulan,
            ],
            'tahunTersedia' => $request->tahunTersedia(),
        ]);
    }
}
