<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\BidangFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Bidang extends Model
{
    /** @use HasFactory<BidangFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'bidang';

    protected $fillable = ['nama_bidang'];

    /**
     * @return HasMany<SubBidang, $this>
     */
    public function subBidang(): HasMany
    {
        return $this->hasMany(SubBidang::class, 'bidang_id');
    }
}
