<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('super_kategori')) {
            Schema::rename('super_kategori', 'bidang');
            Schema::table('bidang', function (Blueprint $table) {
                $table->renameColumn('nama_super_kategori', 'nama_bidang');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('bidang')) {
            Schema::table('bidang', function (Blueprint $table) {
                $table->renameColumn('nama_bidang', 'nama_super_kategori');
            });
            Schema::rename('bidang', 'super_kategori');
        }
    }
};
