<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_panen', function (Blueprint $table) {
            $table->string('sumber_pencatatan', 20)->default('petani')->after('catatan');
            $table->foreignUuid('dicatat_oleh')->nullable()->after('sumber_pencatatan')->constrained('user')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('laporan_panen', function (Blueprint $table) {
            $table->dropForeign(['dicatat_oleh']);
            $table->dropColumn(['sumber_pencatatan', 'dicatat_oleh']);
        });
    }
};
