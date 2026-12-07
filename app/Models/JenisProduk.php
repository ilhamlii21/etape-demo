<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Enums\TipeJenisProduk;
use Database\Factories\JenisProdukFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Kelas dasar (konkret) untuk Single Table Inheritance jenis produk.
 *
 * Catatan desain: issue #95 meminta kelas abstrak, namun API statis Eloquent
 * (with(), factory(), query()) menginstansiasi kelas dasar sehingga PHP `abstract`
 * mematahkan semuanya. Kelas ini diperlakukan sebagai base STI: gunakan subclass
 * (JenisTanaman/JenisBibitPohon) untuk membuat data baru; baris dari DB selalu
 * di-hydrate ke subclass sesuai kolom `type`.
 * Diskriminator `type` diisi otomatis oleh subclass lewat $attributes default.
 *
 * Subclass: JenisTanaman (type=tanaman), JenisBibitPohon (type=bibit_pohon).
 * Query JenisProduk::query() mengembalikan instans subclass sesuai kolom `type`.
 *
 * @property string $id
 * @property string $kategori_produk_id
 * @property string $nama_jenis
 * @property TipeJenisProduk $type
 * @property int|null $durasi_panen_hari
 * @property PolaPanen|null $pola_panen
 * @property int|null $interval_panen_hari
 * @property int|null $jumlah_interval
 * @property MetodePerbanyakan|null $metode_perbanyakan
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class JenisProduk extends Model
{
    /** @use HasFactory<JenisProdukFactory> */
    use HasFactory;

    use HasUuids;

    /** Nilai diskriminator STI untuk subclass ini (diisi otomatis saat creating). */
    public const TipeJenisProduk TIPE = TipeJenisProduk::TANAMAN;

    protected $table = 'jenis_produk';

    protected $fillable = [
        'kategori_produk_id',
        'nama_jenis',
        'type',
        'foto_url',
        'durasi_panen_hari',
        'pola_panen',
        'interval_panen_hari',
        'jumlah_interval',
        'metode_perbanyakan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => TipeJenisProduk::class,
            'pola_panen' => PolaPanen::class,
            'metode_perbanyakan' => MetodePerbanyakan::class,
            'durasi_panen_hari' => 'integer',
            'interval_panen_hari' => 'integer',
            'jumlah_interval' => 'integer',
        ];
    }

    /**
     * Peta diskriminator DB -> kelas subclass.
     *
     * @return array<string, class-string<self>>
     */
    public static function petaTipe(): array
    {
        return [
            JenisTanaman::TIPE->value => JenisTanaman::class,
            JenisBibitPohon::TIPE->value => JenisBibitPohon::class,
        ];
    }

    /**
     * Instansiasi ulang model ke subclass sesuai kolom `type` saat hydrate dari DB.
     *
     * @param  array<string, mixed>|\stdClass  $attributes
     */
    public function newFromBuilder($attributes = [], $connection = null): static
    {
        $tipe = is_array($attributes) ? ($attributes['type'] ?? null) : ($attributes->type ?? null);
        $kelas = static::petaTipe()[(string) $tipe] ?? static::class;

        /** @var static $model */
        $model = new $kelas;
        $model->setRawAttributes((array) $attributes, true);
        // Baris ini berasal dari DB (meniru newInstance([], true) milik Laravel):
        // tanpa penanda exists, save() akan INSERT ulang dan menabrak constraint PK.
        $model->exists = true;

        return $model;
    }

    /**
     * Arahkan pembuatan record lewat kelas dasar ke subclass sesuai `type`
     * (default tanaman) karena pembuatan data baru harus lewat subclass.
     *
     * @param  array<string, mixed>  $attributes
     */
    public static function create(array $attributes = []): static
    {
        $kelas = isset($attributes['type'])
            ? (static::petaTipe()[(string) $attributes['type']] ?? static::class)
            : static::class;

        // Kelas dasar tanpa `type` berarti default: jenis tanaman.
        if ($kelas === self::class) {
            $kelas = JenisTanaman::class;
        }

        /** @var static $model */
        $model = new $kelas;
        $model->fill($attributes)->save();

        return $model;
    }

    /**
     * @return BelongsTo<KategoriProduk, $this>
     */
    public function kategoriProduk(): BelongsTo
    {
        return $this->belongsTo(KategoriProduk::class, 'kategori_produk_id');
    }

    /**
     * @return HasMany<Penanaman, $this>
     */
    public function penanaman(): HasMany
    {
        return $this->hasMany(Penanaman::class, 'jenis_id');
    }

    /**
     * @return HasMany<ProdukKatalog, $this>
     */
    public function produkKatalog(): HasMany
    {
        return $this->hasMany(ProdukKatalog::class, 'jenis_id');
    }

    protected static function boot(): void
    {
        parent::boot();

        // Scope pembatasan tipe hanya untuk subclass, bukan query dasar.
        if (static::class !== self::class) {
            static::addGlobalScope('tipe', function (Builder $builder): void {
                $builder->where('type', static::TIPE);
            });
        }
    }
}
