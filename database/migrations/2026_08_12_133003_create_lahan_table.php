<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lahan', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nama_lahan')->nullable();
            $table->foreignUuid('kecamatan_id')->constrained('kecamatan')->cascadeOnDelete();
            $table->foreignUuid('user_id')->constrained('user')->cascadeOnDelete();
            $table->float('luas_lahan');
            $table->integer('kapasitas')->default(0);
            $table->enum('status_lahan', ['aktif', 'inaktif', 'belum_verifikasi'])->default('belum_verifikasi');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lahan');
    }
};
