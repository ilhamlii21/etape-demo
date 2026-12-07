<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jenis_produk', function (Blueprint $table) {
            // ponytail: backfill 'tanaman' untuk seluruh baris lama karena data eksisting
            // memang tanaman; upgrade path: hapus default jika kedua tipe wajib eksplisit.
            $table->enum('type', ['tanaman', 'bibit_pohon'])->default('tanaman')->after('id');
            $table->integer('durasi_panen_hari')->nullable()->change();
            $table->enum('pola_panen', ['sekali_panen', 'panen_berulang'])->nullable()->after('durasi_panen_hari');
            $table->integer('interval_panen_hari')->nullable()->after('pola_panen');
            $table->enum('metode_perbanyakan', ['bibit', 'stek', 'cangkok', 'okulasi'])->nullable()->after('interval_panen_hari');
        });
    }

    public function down(): void
    {
        // Baris non-tanaman (bibit pohon) tak punya durasi panen sehingga tidak
        // dapat dipetakan ke skema lama (durasi NOT NULL) — dihapus saat rollback.
        DB::table('jenis_produk')->where('type', 'bibit_pohon')->delete();

        // ponytail: baris tanaman dipertahankan; kolom pola/interval/metode hilang
        // bersama kolomnya — upgrade path: arsip ke tabel samping jika perlu restore.
        Schema::table('jenis_produk', function (Blueprint $table) {
            $table->integer('durasi_panen_hari')->nullable(false)->change();
            $table->dropColumn(['type', 'pola_panen', 'interval_panen_hari', 'metode_perbanyakan']);
        });
    }
};
