<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\StatusLahan;
use Carbon\Carbon;
use Database\Factories\LahanFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string|null $nama_lahan
 * @property string $kecamatan_id
 * @property string $user_id
 * @property float $luas_lahan
 * @property int $kapasitas
 * @property StatusLahan $status_lahan
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Kecamatan|null $kecamatan
 * @property-read User|null $user
 * @property-read Collection<int, Penanaman> $penanaman
 * @property-read Collection<int, BibitPohon> $bibitPohon
 * @property-read Collection<int, LaporanTanam> $laporanTanam
 * @property-read Collection<int, LaporanPanen> $laporanPanen
 * @property-read Collection<int, LaporanBibit> $laporanBibit
 */
class Lahan extends Model
{
    /** @use HasFactory<LahanFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'lahan';

    protected $fillable = [
        'nama_lahan',
        'kecamatan_id',
        'user_id',
        'luas_lahan',
        'kapasitas',
        'status_lahan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'luas_lahan' => 'float',
            'kapasitas' => 'integer',
            'status_lahan' => StatusLahan::class,
        ];
    }

    /**
     * @return BelongsTo<Kecamatan, $this>
     */
    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class, 'kecamatan_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<Penanaman, $this>
     */
    public function penanaman(): HasMany
    {
        return $this->hasMany(Penanaman::class, 'lahan_id');
    }

    /**
     * @return HasMany<LaporanTanam, $this>
     */
    public function laporanTanam(): HasMany
    {
        return $this->hasMany(LaporanTanam::class, 'lahan_id');
    }

    /**
     * @return HasMany<LaporanPanen, $this>
     */
    public function laporanPanen(): HasMany
    {
        return $this->hasMany(LaporanPanen::class, 'lahan_id');
    }

    /**
     * @return HasMany<BibitPohon, $this>
     */
    public function bibitPohon(): HasMany
    {
        return $this->hasMany(BibitPohon::class, 'lahan_id');
    }

    /**
     * @return HasMany<LaporanBibit, $this>
     */
    public function laporanBibit(): HasMany
    {
        return $this->hasMany(LaporanBibit::class, 'lahan_id');
    }
}
