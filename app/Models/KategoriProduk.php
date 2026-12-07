<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\KategoriProdukFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriProduk extends Model
{
    /** @use HasFactory<KategoriProdukFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'kategori_produk';

    protected $fillable = ['sub_bidang_id', 'nama_kategori'];

    /**
     * @return BelongsTo<SubBidang, $this>
     */
    public function subBidang(): BelongsTo
    {
        return $this->belongsTo(SubBidang::class, 'sub_bidang_id');
    }

    /**
     * @return HasMany<JenisProduk, $this>
     */
    public function jenisProduk(): HasMany
    {
        return $this->hasMany(JenisProduk::class, 'kategori_produk_id');
    }
}
