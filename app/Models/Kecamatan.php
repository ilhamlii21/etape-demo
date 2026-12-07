<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\KecamatanFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kecamatan extends Model
{
    /** @use HasFactory<KecamatanFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'kecamatan';

    protected $fillable = ['chapter_pasar_id', 'nama', 'foto_url'];

    /**
     * @return BelongsTo<ChapterPasar, $this>
     */
    public function chapterPasar(): BelongsTo
    {
        return $this->belongsTo(ChapterPasar::class, 'chapter_pasar_id');
    }

    /**
     * @return HasMany<Lahan, $this>
     */
    public function lahan(): HasMany
    {
        return $this->hasMany(Lahan::class, 'kecamatan_id');
    }

    /**
     * @return HasMany<ProdukKatalog, $this>
     */
    public function produkKatalog(): HasMany
    {
        return $this->hasMany(ProdukKatalog::class, 'kecamatan_id');
    }
}
