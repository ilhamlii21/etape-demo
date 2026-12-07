<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\DetailPesananFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailPesanan extends Model
{
    /** @use HasFactory<DetailPesananFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'detail_pesanan';

    protected $fillable = [
        'pesanan_id',
        'produk_katalog_id',
        'jumlah',
        'harga_satuan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'jumlah' => 'integer',
            'harga_satuan' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Pesanan, $this>
     */
    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class, 'pesanan_id');
    }

    /**
     * @return BelongsTo<ProdukKatalog, $this>
     */
    public function produkKatalog(): BelongsTo
    {
        return $this->belongsTo(ProdukKatalog::class, 'produk_katalog_id');
    }
}
