<?php

namespace Database\Factories;

use App\Enums\StatusLahan;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lahan>
 */
class LahanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nama_lahan' => 'Lahan '.fake()->streetName(),
            'kecamatan_id' => Kecamatan::factory(),
            'user_id' => User::factory(),
            // Satuan resmi aplikasi adalah m² (lihat DESIGN.md Bab 8), bukan hektar.
            'luas_lahan' => fake()->numberBetween(500, 12000),
            'kapasitas' => fake()->numberBetween(100, 5000),
            'status_lahan' => StatusLahan::AKTIF,
        ];
    }
}
