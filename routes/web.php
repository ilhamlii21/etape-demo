<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BibitPohonController;
use App\Http\Controllers\BidangController;
use App\Http\Controllers\ChapterPasarController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GlobalSearchController;
use App\Http\Controllers\HasilPanenController;
use App\Http\Controllers\JenisProdukController;
use App\Http\Controllers\KatalogProdukController;
use App\Http\Controllers\KategoriProdukController;
use App\Http\Controllers\KecamatanController;
use App\Http\Controllers\LahanController;
use App\Http\Controllers\PengajuanPenanamanController;
use App\Http\Controllers\PesananController;
use App\Http\Controllers\PetaniController;
use App\Http\Controllers\SiklusTanamController;
use App\Http\Controllers\StatistikController;
use App\Http\Controllers\SubBidangController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [KatalogProdukController::class, 'beranda'])->name('home');

// Katalog Produk (Akses Publik / Read)
Route::get('katalog', [KatalogProdukController::class, 'index'])->name('katalog.index');
Route::get('katalog/{produkKatalog}', [KatalogProdukController::class, 'show'])->name('katalog.show');

// Statistik Publik (Akses Publik / Read)
Route::get('statistik', [StatistikController::class, 'index'])->name('statistik.index');

// SIGAOKMAS External Link Redirect (publik: tautan harga pasar dipakai pengunjung katalog)
Route::get('sigaokmas', [SiklusTanamController::class, 'sigaokmas'])->name('sigaokmas');

Route::middleware(['auth', 'verified'])->group(function () {
    // 1. Dashboard Subpages
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('dashboard/global-search', [GlobalSearchController::class, 'search'])
        ->middleware('throttle:60,1')
        ->name('dashboard.global-search');

    Route::middleware(['role:super_admin,admin_pusat'])->group(function () {
        Route::get('dashboard/chapter-pasar', [DashboardController::class, 'chapterPasar'])->name('dashboard.chapter-pasar');
        Route::get('dashboard/kecamatan', [DashboardController::class, 'kecamatan'])->name('dashboard.kecamatan');

        // Empat tingkat klasifikasi SRS v1.3 (Bidang -> Sub Bidang -> Kategori
        // Produk -> Jenis Produk), seluruh halaman bernaung di bawah dashboard.
        Route::get('dashboard/bidang', [BidangController::class, 'index'])->name('bidang.index');
        Route::get('dashboard/sub-bidang', [SubBidangController::class, 'index'])->name('sub-bidang.index');
        Route::get('dashboard/kategori-produk', [KategoriProdukController::class, 'index'])->name('kategori-produk.index');
        Route::get('dashboard/jenis-produk', [JenisProdukController::class, 'index'])->name('jenis-produk.index');
    });

    Route::middleware(['role:super_admin,admin_pusat,admin_chapter'])->group(function () {
        Route::get('dashboard/lahan', [DashboardController::class, 'lahan'])->name('dashboard.lahan');
        Route::get('dashboard/petani', [DashboardController::class, 'petani'])->name('dashboard.petani');
        Route::get('dashboard/pelaporan', [DashboardController::class, 'pusatPelaporan'])->name('dashboard.pelaporan');
        Route::get('dashboard/produk-katalog', [DashboardController::class, 'produkKatalog'])->name('dashboard.produk-katalog');
        Route::get('dashboard/pesanan', [DashboardController::class, 'pesanan'])->name('dashboard.pesanan');
        Route::post('pesanan', [PesananController::class, 'store'])->name('pesanan.store');
        Route::get('pesanan/{pesanan}', [PesananController::class, 'show'])->name('pesanan.show');
    });

    Route::middleware(['role:super_admin'])->group(function () {
        Route::get('dashboard/admin', [DashboardController::class, 'adminManagement'])->name('dashboard.admin');
    });

    Route::get('dashboard/siklus-tanam', [DashboardController::class, 'siklusTanam'])->name('dashboard.siklus-tanam');
    Route::get('dashboard/bibit-pohon', [BibitPohonController::class, 'index'])->name('dashboard.bibit-pohon');
    Route::get('dashboard/bibit-pohon/export', [BibitPohonController::class, 'export'])->name('dashboard.bibit-pohon.export');
    Route::get('dashboard/hasil-panen', [HasilPanenController::class, 'index'])->name('dashboard.hasil-panen');
    Route::post('dashboard/hasil-panen', [HasilPanenController::class, 'store'])->name('dashboard.hasil-panen.store');
    Route::get('dashboard/hasil-panen/export', [HasilPanenController::class, 'export'])->name('dashboard.hasil-panen.export');

    // 2. Kelola Chapter Pasar & Kecamatan & Produk
    Route::middleware(['role:super_admin,admin_pusat'])->group(function () {
        Route::resource('chapter-pasar', ChapterPasarController::class)->only(['store', 'update', 'destroy']);
        Route::post('chapter-pasar/{chapter_pasar}/foto', [ChapterPasarController::class, 'uploadFoto'])->name('chapter-pasar.foto.upload');
        Route::delete('chapter-pasar/{chapter_pasar}/foto', [ChapterPasarController::class, 'hapusFoto'])->name('chapter-pasar.foto.hapus');

        Route::resource('kecamatan', KecamatanController::class)->only(['store', 'update', 'destroy']);
        Route::post('kecamatan/{kecamatan}/foto', [KecamatanController::class, 'uploadFoto'])->name('kecamatan.foto.upload');
        Route::delete('kecamatan/{kecamatan}/foto', [KecamatanController::class, 'hapusFoto'])->name('kecamatan.foto.hapus');

        Route::resource('lahan', LahanController::class)->only(['store', 'update', 'destroy']);
        Route::resource('admin', AdminController::class)->only(['store', 'update', 'destroy']);

        Route::resource('bidang', BidangController::class)->only(['store', 'update', 'destroy']);
        Route::resource('sub-bidang', SubBidangController::class)->only(['store', 'update', 'destroy']);
        Route::resource('kategori-produk', KategoriProdukController::class)->only(['store', 'update', 'destroy']);
        Route::resource('jenis-produk', JenisProdukController::class)->only(['store', 'update', 'destroy']);
        Route::post('jenis-produk/{jenis_produk}/foto', [JenisProdukController::class, 'uploadFoto'])->name('jenis-produk.foto.upload');
        Route::delete('jenis-produk/{jenis_produk}/foto', [JenisProdukController::class, 'hapusFoto'])->name('jenis-produk.foto.hapus');

        Route::resource('katalog', KatalogProdukController::class)->only(['store', 'update', 'destroy'])->parameters(['katalog' => 'produkKatalog']);
        Route::post('katalog/{produkKatalog}/foto', [KatalogProdukController::class, 'uploadFoto'])->name('katalog.foto.upload');
        Route::delete('katalog/{produkKatalog}/foto', [KatalogProdukController::class, 'hapusFoto'])->name('katalog.foto.hapus');
    });

    // 3. Mutasi Siklus Tanam. Parameter rute tetap `{penanaman}` karena
    // mengikat model Penanaman; hanya nama rute dan URL yang memakai istilah
    // antarmuka `siklus-tanam`.
    Route::post('siklus-tanam', [SiklusTanamController::class, 'store'])->name('siklus-tanam.store');
    Route::put('siklus-tanam/{penanaman}', [SiklusTanamController::class, 'update'])->name('siklus-tanam.update');
    Route::delete('siklus-tanam/{penanaman}', [SiklusTanamController::class, 'destroy'])->name('siklus-tanam.destroy');

    // 3b. Mutasi Bibit Pohon. Ditulis terpisah dari siklus tanam karena
    // progresnya memakai satuan cm, bukan persentase panen.
    Route::post('bibit-pohon', [BibitPohonController::class, 'store'])->name('bibit-pohon.store');
    Route::put('bibit-pohon/{bibitPohon}', [BibitPohonController::class, 'update'])->name('bibit-pohon.update');
    Route::delete('bibit-pohon/{bibitPohon}', [BibitPohonController::class, 'destroy'])->name('bibit-pohon.destroy');

    // 4. Kelola Petani
    Route::middleware(['role:super_admin,admin_pusat,admin_chapter'])->group(function () {
        Route::post('petani/register', [PetaniController::class, 'store'])->name('petani.register');
        Route::put('petani/{petani}', [PetaniController::class, 'update'])->name('petani.update');
        Route::delete('petani/{petani}', [PetaniController::class, 'destroy'])->name('petani.destroy');

        Route::post('pengajuan/{pengajuan}/approve', [PengajuanPenanamanController::class, 'approve'])->name('pengajuan.approve');
        Route::post('pengajuan/{pengajuan}/reject', [PengajuanPenanamanController::class, 'reject'])->name('pengajuan.reject');
    });

    // 5. Pengajuan Petani
    Route::middleware(['role:petani'])->group(function () {
        Route::post('pengajuan/perubahan-data', [PengajuanPenanamanController::class, 'ajukanPerubahanData'])->name('pengajuan.perubahan-data');
        Route::post('pengajuan/laporan-panen', [PengajuanPenanamanController::class, 'ajukanLaporanPanen'])->name('pengajuan.laporan-panen');
        Route::post('pengajuan/laporan-tanam', [PengajuanPenanamanController::class, 'ajukanLaporanTanam'])->name('pengajuan.laporan-tanam');
        Route::post('pengajuan/laporan-bibit', [PengajuanPenanamanController::class, 'ajukanLaporanBibit'])->name('pengajuan.laporan-bibit');
    });
});

require __DIR__.'/settings.php';

// 6. Rute Fallback 404 Not Found
Route::fallback(function (Request $request) {
    if ($request->is('api/*') || $request->expectsJson()) {
        abort(404);
    }

    return inertia('error-404', [
        'status' => 404,
    ])->toResponse($request)->setStatusCode(404);
});
