<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE `pengajuan` MODIFY COLUMN `tipe_pengajuan` ENUM('laporan_panen', 'laporan_tanam', 'perubahan_data', 'laporan_bibit') NOT NULL");
        } else {
            Schema::table('pengajuan', function (Blueprint $table) {
                $table->string('tipe_pengajuan')->change();
            });
        }

        Schema::create('laporan_bibit', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pengajuan_id')->nullable()->constrained('pengajuan')->cascadeOnDelete();
            $table->foreignUuid('lahan_id')->constrained('lahan')->cascadeOnDelete();
            $table->foreignUuid('bibit_id')->constrained('bibit_pohon')->cascadeOnDelete();
            $table->date('tanggal_laporan');
            $table->string('foto_url')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laporan_bibit');

        if (DB::getDriverName() === 'mysql') {
            DB::table('pengajuan')->where('tipe_pengajuan', 'laporan_bibit')->delete();
            DB::statement("ALTER TABLE `pengajuan` MODIFY COLUMN `tipe_pengajuan` ENUM('laporan_panen', 'laporan_tanam', 'perubahan_data') NOT NULL");
        } else {
            DB::table('pengajuan')->where('tipe_pengajuan', 'laporan_bibit')->delete();
            Schema::table('pengajuan', function (Blueprint $table) {
                $table->enum('tipe_pengajuan', ['laporan_panen', 'laporan_tanam', 'perubahan_data'])->change();
            });
        }
    }
};
