<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penanaman', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lahan_id')->constrained('lahan')->cascadeOnDelete();
            $table->foreignUuid('jenis_id')->constrained('jenis_produk')->cascadeOnDelete();
            $table->string('nama_jenis'); // denormalisasi dari JenisProduk
            $table->date('tanggal_tanam');
            $table->enum('status', ['diajukan', 'disetujui', 'ditolak'])->default('diajukan');
            $table->integer('populasi');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penanaman');
    }
};
