<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\StatusPenanaman;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * ItemProduksi: Kelas dasar abstrak untuk entitas produksi pada lahan pertanian (Penanaman & BibitPohon).
 *
 * @property string $id
 * @property string $lahan_id
 * @property string $jenis_id
 * @property string $nama_jenis
 * @property StatusPenanaman $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Lahan|null $lahan
 * @property-read JenisProduk|null $jenisProduk
 */
abstract class ItemProduksi extends Model
{
    /** @use HasFactory<Factory<ItemProduksi>> */
    use HasFactory;

    use HasUuids;

    /**
     * @return BelongsTo<Lahan, $this>
     */
    public function lahan(): BelongsTo
    {
        return $this->belongsTo(Lahan::class, 'lahan_id');
    }

    /**
     * @return BelongsTo<JenisProduk, $this>
     */
    public function jenisProduk(): BelongsTo
    {
        return $this->belongsTo(JenisProduk::class, 'jenis_id');
    }

    /**
     * Hitung nilai progress produksi:
     * - Penanaman: persentase panen (0.0 - 100.0).
     * - BibitPohon: dimensi tinggi bibit dalam centimeter (cm).
     */
    abstract public function hitungProgress(?Carbon $sekarang = null): float;

    /**
     * Label representasi progress untuk UI.
     */
    abstract public function labelProgress(?Carbon $sekarang = null): string;
}
