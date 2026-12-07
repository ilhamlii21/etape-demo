<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\StatusPenanaman;
use Carbon\Carbon;
use Database\Factories\BibitPohonFactory;
use Illuminate\Database\Eloquent\Attributes\UseFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * BibitPohon: produksi bibit pohon perkebunan pada lahan.
 * Progress diukur dari dimensi tinggi bibit dalam centimeter (cm), bukan persentase panen/tanggal.
 *
 * @property int $umur_bulan
 * @property float $tinggi_bibit_cm
 * @property int $stok_bibit
 * @property-read Collection<int, LaporanBibit> $laporanBibit
 */
#[UseFactory(BibitPohonFactory::class)]
class BibitPohon extends ItemProduksi
{
    /** @use HasFactory<BibitPohonFactory> */
    use HasFactory;

    protected $table = 'bibit_pohon';

    protected $fillable = [
        'lahan_id',
        'jenis_id',
        'nama_jenis',
        'status',
        'umur_bulan',
        'tinggi_bibit_cm',
        'stok_bibit',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusPenanaman::class,
            'umur_bulan' => 'integer',
            'tinggi_bibit_cm' => 'float',
            'stok_bibit' => 'integer',
        ];
    }

    /**
     * @return HasMany<LaporanBibit, $this>
     */
    public function laporanBibit(): HasMany
    {
        return $this->hasMany(LaporanBibit::class, 'bibit_id');
    }

    /**
     * Hitung progress produksi bibit pohon.
     * Menggunakan dimensi tinggi bibit dalam cm (bukan persentase 0-100%).
     */
    public function hitungProgress(?Carbon $sekarang = null): float
    {
        return (float) ($this->tinggi_bibit_cm ?? 0);
    }

    /**
     * Label representasi progress untuk UI (contoh: "35 cm").
     */
    public function labelProgress(?Carbon $sekarang = null): string
    {
        return "{$this->tinggi_bibit_cm} cm";
    }
}
