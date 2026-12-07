<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\LaporanTanamFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaporanTanam extends Model
{
    /** @use HasFactory<LaporanTanamFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'laporan_tanam';

    protected $fillable = [
        'pengajuan_id',
        'lahan_id',
        'penanaman_id',
        'tanggal_laporan',
        'foto_url',
        'catatan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_laporan' => 'date',
        ];
    }

    /**
     * @return BelongsTo<Pengajuan, $this>
     */
    public function pengajuan(): BelongsTo
    {
        return $this->belongsTo(Pengajuan::class, 'pengajuan_id');
    }

    /**
     * @return BelongsTo<Lahan, $this>
     */
    public function lahan(): BelongsTo
    {
        return $this->belongsTo(Lahan::class, 'lahan_id');
    }

    /**
     * @return BelongsTo<Penanaman, $this>
     */
    public function penanaman(): BelongsTo
    {
        return $this->belongsTo(Penanaman::class, 'penanaman_id');
    }

    /**
     * Ambil durasi panen (dalam hari) secara otomatis dari jenis produk penanaman.
     */
    public function getDurasiPanenAttribute(): int
    {
        return $this->penanaman?->jenisProduk->durasi_panen_hari ?? 0;
    }
}
