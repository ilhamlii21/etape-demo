<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ProdukKatalogFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProdukKatalog extends Model
{
    /** @use HasFactory<ProdukKatalogFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'produk_katalog';

    protected $fillable = ['jenis_id', 'kecamatan_id', 'stok', 'harga', 'foto_url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'stok' => 'integer',
            'harga' => 'float',
        ];
    }

    /**
     * @return BelongsTo<JenisProduk, $this>
     */
    public function jenisProduk(): BelongsTo
    {
        return $this->belongsTo(JenisProduk::class, 'jenis_id');
    }

    /**
     * @return BelongsTo<Kecamatan, $this>
     */
    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class, 'kecamatan_id');
    }

    /**
     * @return HasMany<DetailPesanan, $this>
     */
    public function detailPesanan(): HasMany
    {
        return $this->hasMany(DetailPesanan::class, 'produk_katalog_id');
    }
}
