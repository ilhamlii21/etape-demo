<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_panen', function (Blueprint $table): void {
            $table->index('tanggal_laporan');
        });
    }

    public function down(): void
    {
        Schema::table('laporan_panen', function (Blueprint $table): void {
            $table->dropIndex(['tanggal_laporan']);
        });
    }
};
