<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\SubBidangFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubBidang extends Model
{
    /** @use HasFactory<SubBidangFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'sub_bidang';

    protected $fillable = ['bidang_id', 'nama_sub_bidang'];

    /**
     * @return BelongsTo<Bidang, $this>
     */
    public function bidang(): BelongsTo
    {
        return $this->belongsTo(Bidang::class, 'bidang_id');
    }

    /**
     * @return HasMany<KategoriProduk, $this>
     */
    public function kategoriProduk(): HasMany
    {
        return $this->hasMany(KategoriProduk::class, 'sub_bidang_id');
    }
}
