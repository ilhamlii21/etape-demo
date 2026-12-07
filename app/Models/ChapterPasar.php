<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ChapterPasarFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChapterPasar extends Model
{
    /** @use HasFactory<ChapterPasarFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'chapter_pasar';

    protected $fillable = ['nama', 'foto_url'];

    /**
     * @return HasMany<User, $this>
     */
    public function user(): HasMany
    {
        return $this->hasMany(User::class, 'chapter_pasar_id');
    }

    /**
     * @return HasMany<Kecamatan, $this>
     */
    public function kecamatan(): HasMany
    {
        return $this->hasMany(Kecamatan::class, 'chapter_pasar_id');
    }
}
