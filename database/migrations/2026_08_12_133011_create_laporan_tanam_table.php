<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('laporan_tanam', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pengajuan_id')->nullable()->constrained('pengajuan')->cascadeOnDelete();
            $table->foreignUuid('lahan_id')->constrained('lahan')->cascadeOnDelete();
            $table->foreignUuid('penanaman_id')->constrained('penanaman')->cascadeOnDelete();
            $table->date('tanggal_laporan');
            $table->string('foto_url')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laporan_tanam');
    }
};
