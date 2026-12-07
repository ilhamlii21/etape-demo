<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\PerubahanDataFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PerubahanData extends Model
{
    /** @use HasFactory<PerubahanDataFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'perubahan_data';

    protected $fillable = ['pengajuan_id', 'data_lama', 'data_baru'];

    protected $casts = [
        'data_lama' => 'array',
        'data_baru' => 'array',
    ];

    /**
     * @return BelongsTo<Pengajuan, $this>
     */
    public function pengajuan(): BelongsTo
    {
        return $this->belongsTo(Pengajuan::class, 'pengajuan_id');
    }
}
