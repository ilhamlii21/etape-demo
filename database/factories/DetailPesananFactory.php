<?php

namespace Database\Factories;

use App\Models\DetailPesanan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DetailPesanan>
 */
class DetailPesananFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'pesanan_id' => Pesanan::factory(),
            'produk_katalog_id' => ProdukKatalog::factory(),
            'jumlah' => $this->faker->numberBetween(1, 20),
            'harga_satuan' => $this->faker->randomFloat(2, 5000, 50000),
        ];
    }
}
