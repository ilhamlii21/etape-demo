<?php

namespace Database\Factories;

use App\Enums\StatusPenanaman;
use App\Models\JenisProduk;
use App\Models\Lahan;
use App\Models\Penanaman;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Penanaman>
 */
class PenanamanFactory extends Factory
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
            'jenis_id' => JenisProduk::factory(),
            'nama_jenis' => $this->faker->words(2, true),
            'tanggal_tanam' => $this->faker->date(),
            'status' => $this->faker->randomElement(StatusPenanaman::cases()),
            'populasi' => $this->faker->numberBetween(100, 10000),
        ];
    }
}
