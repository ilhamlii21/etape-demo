<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Http\Requests\StoreJenisProdukRequest;
use App\Http\Requests\UpdateJenisProdukRequest;
use App\Models\Bidang;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Services\FotoService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

class JenisProdukController extends Controller
{
    public function index(): Response
    {
        $jenisProduks = JenisProduk::with(['kategoriProduk.subBidang.bidang', 'penanaman'])
            ->withCount(['penanaman as total_siklus_aktif' => function (Builder $q): void {
                $q->where('status', StatusPenanaman::DISETUJUI);
            }])
            ->withSum('produkKatalog as total_stok_katalog', 'stok')
            ->latest()
            ->get()
            ->map(function (JenisProduk $jp): array {
                return [
                    'id' => $jp->id,
                    'kategori_produk_id' => $jp->kategori_produk_id,
                    'nama_jenis' => $jp->nama_jenis,
                    'type' => $jp->type->value,
                    'durasi_panen_hari' => $jp->durasi_panen_hari,
                    'pola_panen' => $jp->pola_panen?->value,
                    'interval_panen_hari' => $jp->interval_panen_hari,
                    'jumlah_interval' => $jp->jumlah_interval,
                    'metode_perbanyakan' => $jp->metode_perbanyakan?->value,
                    'total_siklus_aktif' => (int) $jp->getAttribute('total_siklus_aktif'),
                    'total_stok_katalog' => (int) ($jp->getAttribute('total_stok_katalog') ?? 0),
                    'foto_url' => $jp->foto_url,
                    'created_at' => $jp->created_at ? $jp->created_at->format('d M Y') : '-',
                    'kategori_produk' => $jp->kategoriProduk,
                ];
            });

        $kategoriProduks = KategoriProduk::with('subBidang.bidang')->get();
        $bidangs = Bidang::with('subBidang')->get();

        $totalJenis = $jenisProduks->count();
        $totalTanaman = $jenisProduks->where('type', 'tanaman')->count();
        $totalBibit = $jenisProduks->where('type', 'bibit_pohon')->count();
        $totalSiklusAktif = (int) $jenisProduks->sum('total_siklus_aktif');
        $rataDurasi = round($jenisProduks->pluck('durasi_panen_hari')->filter()->avg() ?: 70);

        $stats = [
            'total_jenis' => $totalJenis,
            'total_tanaman' => $totalTanaman,
            'total_bibit' => $totalBibit,
            'total_siklus_aktif' => $totalSiklusAktif,
            'total_kategori' => $kategoriProduks->count(),
            'rata_durasi_hari' => (int) $rataDurasi,
        ];

        return Inertia::render('dashboard/JenisProdukPage', [
            'jenisProduk' => $jenisProduks,
            'kategoriProduks' => $kategoriProduks,
            'bidangs' => $bidangs,
            'stats' => $stats,
        ]);
    }

    public function store(StoreJenisProdukRequest $request, FotoService $fotoService): RedirectResponse
    {
        $validated = $request->validated();
        $fotoFile = $request->file('foto');
        unset($validated['foto']);

        $jenisProduk = JenisProduk::create($validated);

        // Unggah foto jika disertakan
        if ($fotoFile instanceof UploadedFile) {
            $jenisProduk->foto_url = $fotoService->simpan(
                $fotoFile,
                folder: 'jenis-produk/'.$jenisProduk->id,
                nama: 'foto',
            );
            $jenisProduk->save();
        }

        return redirect()->back()->with('success', 'Jenis Produk berhasil ditambahkan.');
    }

    public function update(UpdateJenisProdukRequest $request, JenisProduk $jenisProduk): RedirectResponse
    {
        $data = $request->validated();

        // Tipe tidak boleh berubah (subclasses tidak saling konversi).
        unset($data['type']);
        $jenisProduk->update($data);

        return redirect()->back()->with('success', 'Jenis Produk berhasil diperbarui.');
    }

    /**
     * Mengunggah atau mengganti foto Jenis Produk.
     */
    public function uploadFoto(Request $request, JenisProduk $jenisProduk, FotoService $fotoService): RedirectResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('foto');

        $jenisProduk->foto_url = $fotoService->ganti(
            $file,
            folder: 'jenis-produk/'.$jenisProduk->id,
            nama: 'foto',
            urlLama: $jenisProduk->foto_url,
        );
        $jenisProduk->save();

        return redirect()->back()->with('success', 'Foto Jenis Produk berhasil diperbarui.');
    }

    /**
     * Menghapus foto Jenis Produk.
     */
    public function hapusFoto(JenisProduk $jenisProduk, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($jenisProduk->foto_url);
        $jenisProduk->foto_url = null;
        $jenisProduk->save();

        return redirect()->back()->with('success', 'Foto Jenis Produk berhasil dihapus.');
    }

    /**
     * Menghapus Jenis Produk beserta foto-nya dari disk.
     */
    public function destroy(JenisProduk $jenisProduk, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($jenisProduk->foto_url);
        $jenisProduk->delete();

        return redirect()->back()->with('success', 'Jenis Produk berhasil dihapus.');
    }
}
