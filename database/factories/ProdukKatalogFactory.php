<?php

namespace Database\Factories;

use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\ProdukKatalog;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProdukKatalog>
 */
class ProdukKatalogFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'jenis_id' => JenisProduk::factory(),
            'kecamatan_id' => Kecamatan::factory(),
            'stok' => $this->faker->numberBetween(0, 500),
            'harga' => $this->faker->randomFloat(2, 5000, 100000),
        ];
    }
}
