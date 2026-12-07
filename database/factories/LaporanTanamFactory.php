<?php

namespace Database\Factories;

use App\Models\Lahan;
use App\Models\LaporanTanam;
use App\Models\Penanaman;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LaporanTanam>
 */
class LaporanTanamFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lahan_id' => Lahan::factory(),
            'penanaman_id' => Penanaman::factory(),
            'tanggal_laporan' => fake()->date(),
            'foto_url' => fake()->imageUrl(),
            'catatan' => fake()->sentence(),
        ];
    }
}
