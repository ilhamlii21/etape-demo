<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jenis_produk', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('kategori_produk_id')->constrained('kategori_produk')->cascadeOnDelete();
            $table->string('nama_jenis');
            $table->integer('durasi_panen_hari');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jenis_produk');
    }
};
