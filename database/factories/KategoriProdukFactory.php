<?php

namespace Database\Factories;

use App\Models\KategoriProduk;
use App\Models\SubBidang;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<KategoriProduk>
 */
class KategoriProdukFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'sub_bidang_id' => SubBidang::factory(),
            'nama_kategori' => $this->faker->words(2, true),
        ];
    }
}
