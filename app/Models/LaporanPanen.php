<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use Carbon\Carbon;
use Database\Factories\LaporanPanenFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $id
 * @property string|null $pengajuan_id
 * @property string $penanaman_id
 * @property string|null $lahan_id
 * @property Carbon|string $tanggal_laporan
 * @property int $jumlah_panen
 * @property string|null $foto_url
 * @property string|null $catatan
 * @property SumberPencatatan $sumber_pencatatan
 * @property string|null $dicatat_oleh
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Pengajuan|null $pengajuan
 * @property-read Penanaman|null $penanaman
 * @property-read Lahan|null $lahan
 * @property-read User|null $dicatatOleh
 */
class LaporanPanen extends Model
{
    /** @use HasFactory<LaporanPanenFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'laporan_panen';

    protected $fillable = [
        'pengajuan_id',
        'penanaman_id',
        'lahan_id',
        'tanggal_laporan',
        'jumlah_panen',
        'foto_url',
        'catatan',
        'sumber_pencatatan',
        'dicatat_oleh',
    ];

    /**
     * @return array<string, string|class-string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_laporan' => 'date',
            'jumlah_panen' => 'integer',
            'sumber_pencatatan' => SumberPencatatan::class,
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
     * @return BelongsTo<Penanaman, $this>
     */
    public function penanaman(): BelongsTo
    {
        return $this->belongsTo(Penanaman::class, 'penanaman_id');
    }

    /**
     * @return BelongsTo<Lahan, $this>
     */
    public function lahan(): BelongsTo
    {
        return $this->belongsTo(Lahan::class, 'lahan_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function dicatatOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dicatat_oleh');
    }

    /**
     * Scope untuk laporan panen yang pengajuannya telah disetujui.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeDisetujui(Builder $query): Builder
    {
        return $query->whereHas('pengajuan', fn (Builder $q): Builder => $q->where('status', StatusPengajuan::DISETUJUI));
    }

    /**
     * Scope pembatasan data sesuai peran pengguna (fail-closed).
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeUntukUser(Builder $query, User $user): Builder
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat' => $query,
            'admin_chapter' => $query->whereHas(
                'penanaman.lahan.kecamatan',
                fn (Builder $k): Builder => $k->where('chapter_pasar_id', $user->chapter_pasar_id)
            ),
            'petani' => $query->whereHas(
                'penanaman.lahan',
                fn (Builder $l): Builder => $l->where('user_id', $user->id)
            ),
        };
    }
}
