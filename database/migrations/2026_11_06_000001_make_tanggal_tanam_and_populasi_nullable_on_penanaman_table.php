<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('penanaman', function (Blueprint $table) {
            $table->date('tanggal_tanam')->nullable()->change();
            $table->integer('populasi')->default(0)->change();
        });
    }

    public function down(): void
    {
        Schema::table('penanaman', function (Blueprint $table) {
            $table->date('tanggal_tanam')->nullable(false)->change();
            $table->integer('populasi')->nullable(false)->change();
        });
    }
};
