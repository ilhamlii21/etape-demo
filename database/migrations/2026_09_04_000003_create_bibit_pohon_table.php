<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bibit_pohon', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lahan_id')->constrained('lahan')->cascadeOnDelete();
            $table->foreignUuid('jenis_id')->constrained('jenis_produk')->cascadeOnDelete();
            $table->string('nama_jenis');
            $table->enum('status', ['diajukan', 'disetujui', 'ditolak'])->default('diajukan');
            $table->integer('umur_bulan');
            $table->float('tinggi_bibit_cm');
            $table->integer('stok_bibit');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bibit_pohon');
    }
};
