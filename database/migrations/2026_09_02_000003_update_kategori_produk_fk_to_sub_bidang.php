<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kategori_produk', function (Blueprint $table) {
            $table->foreignUuid('sub_bidang_id')->nullable()->after('id');
        });

        // ponytail: backfill 1 sub_bidang per bidang lama (rename dari super_kategori, PK tetap).
        // Upgrade path: mapping SubBidang riil dari klien, lalu isi manual.
        foreach (DB::table('bidang')->get() as $bidang) {
            $subBidangId = (string) Str::uuid();

            DB::table('sub_bidang')->insert([
                'id' => $subBidangId,
                'bidang_id' => $bidang->id,
                'nama_sub_bidang' => $bidang->nama_bidang,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // super_kategori_id masih menunjuk baris yang sama di tabel bidang (hasil rename)
            DB::table('kategori_produk')
                ->where('super_kategori_id', $bidang->id)
                ->update(['sub_bidang_id' => $subBidangId]);
        }

        // FK lama mungkin sudah tidak ada (datang dari siklus down() yang tidak memulihkan FK).
        $hasOldFk = collect(Schema::getForeignKeys('kategori_produk'))
            ->contains(fn (array $fk): bool => in_array('super_kategori_id', $fk['columns']));

        Schema::table('kategori_produk', function (Blueprint $table) use ($hasOldFk): void {
            $table->foreign('sub_bidang_id')->references('id')->on('sub_bidang')->nullOnDelete();
            if ($hasOldFk) {
                $table->dropForeign(['super_kategori_id']);
            }
            $table->dropColumn('super_kategori_id');
        });
    }

    public function down(): void
    {
        // ponytail: FK super_kategori_id tidak dipulihkan di sini karena saat down() ini jalan
        // tabel masih bernama bidang (rename balik terjadi di down() migrasi rename berikutnya).
        // up() di atas toleran terhadap ketiadaan FK lama, jadi siklus up/down tetap simetris.
        Schema::table('kategori_produk', function (Blueprint $table) {
            $table->dropForeign(['sub_bidang_id']);
            $table->dropColumn('sub_bidang_id');
            $table->foreignUuid('super_kategori_id')->nullable()->after('id');
        });
    }
};
