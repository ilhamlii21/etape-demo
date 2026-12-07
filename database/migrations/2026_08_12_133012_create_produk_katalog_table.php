<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('produk_katalog', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('jenis_id')->constrained('jenis_produk')->cascadeOnDelete();
            $table->integer('stok')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('produk_katalog');
    }
};
