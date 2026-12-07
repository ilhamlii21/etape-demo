<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use Carbon\Carbon;
use Database\Factories\PengajuanFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property string $id
 * @property string $user_id
 * @property string|null $disetujuiOleh
 * @property TipePengajuan $tipe_pengajuan
 * @property StatusPengajuan $status
 * @property Carbon|null $resolved_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read User|null $disetujuiOlehUser
 * @property-read LaporanPanen|null $laporanPanen
 * @property-read LaporanTanam|null $laporanTanam
 * @property-read LaporanBibit|null $laporanBibit
 * @property-read PerubahanData|null $perubahanData
 */
class Pengajuan extends Model
{
    /** @use HasFactory<PengajuanFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'pengajuan';

    protected $fillable = [
        'user_id',
        'disetujuiOleh',
        'tipe_pengajuan',
        'status',
        'resolved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusPengajuan::class,
            'tipe_pengajuan' => TipePengajuan::class,
            'resolved_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function disetujuiOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'disetujuiOleh');
    }

    /**
     * @return HasOne<LaporanPanen, $this>
     */
    public function laporanPanen(): HasOne
    {
        return $this->hasOne(LaporanPanen::class, 'pengajuan_id');
    }

    /**
     * @return HasOne<LaporanTanam, $this>
     */
    public function laporanTanam(): HasOne
    {
        return $this->hasOne(LaporanTanam::class, 'pengajuan_id');
    }

    /**
     * @return HasOne<LaporanBibit, $this>
     */
    public function laporanBibit(): HasOne
    {
        return $this->hasOne(LaporanBibit::class, 'pengajuan_id');
    }

    /**
     * @return HasOne<PerubahanData, $this>
     */
    public function perubahanData(): HasOne
    {
        return $this->hasOne(PerubahanData::class, 'pengajuan_id');
    }

    /**
     * Submit pengajuan action.
     */
    public function ajukan(): void
    {
        $this->status = StatusPengajuan::DIAJUKAN;
        $this->save();
    }
}
