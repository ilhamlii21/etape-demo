<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\MetodePerbanyakan;
use App\Models\JenisBibitPohon;
use App\Models\KategoriProduk;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory untuk subclass JenisBibitPohon (type=bibit_pohon).
 *
 * @extends Factory<JenisBibitPohon>
 */
class JenisBibitPohonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'kategori_produk_id' => KategoriProduk::factory(),
            'nama_jenis' => $this->faker->words(2, true),
            'metode_perbanyakan' => MetodePerbanyakan::BIBIT,
        ];
    }
}
