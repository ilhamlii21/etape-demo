<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jenis_produk', function (Blueprint $table) {
            $table->integer('jumlah_interval')->nullable()->after('interval_panen_hari');
        });
    }

    public function down(): void
    {
        Schema::table('jenis_produk', function (Blueprint $table) {
            $table->dropColumn('jumlah_interval');
        });
    }
};
