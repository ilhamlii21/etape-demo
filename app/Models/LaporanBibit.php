<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\Carbon;
use Database\Factories\LaporanBibitFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * LaporanBibit: Pelaporan perkembangan bibit pohon perkebunan oleh petani.
 *
 * @property string $id
 * @property string|null $pengajuan_id
 * @property string $lahan_id
 * @property string $bibit_id
 * @property Carbon|string $tanggal_laporan
 * @property string|null $foto_url
 * @property string|null $catatan
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Pengajuan|null $pengajuan
 * @property-read Lahan|null $lahan
 * @property-read BibitPohon|null $bibitPohon
 */
class LaporanBibit extends Model
{
    /** @use HasFactory<LaporanBibitFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'laporan_bibit';

    protected $fillable = [
        'pengajuan_id',
        'lahan_id',
        'bibit_id',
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
     * @return BelongsTo<BibitPohon, $this>
     */
    public function bibitPohon(): BelongsTo
    {
        return $this->belongsTo(BibitPohon::class, 'bibit_id');
    }
}
