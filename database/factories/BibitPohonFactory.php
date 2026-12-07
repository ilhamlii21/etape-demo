<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\StatusPenanaman;
use App\Models\BibitPohon;
use App\Models\JenisBibitPohon;
use App\Models\Lahan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BibitPohon>
 */
class BibitPohonFactory extends Factory
{
    protected $model = BibitPohon::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lahan_id' => Lahan::factory(),
            'jenis_id' => JenisBibitPohon::factory(),
            'nama_jenis' => $this->faker->words(2, true),
            'status' => $this->faker->randomElement(StatusPenanaman::cases()),
            'umur_bulan' => $this->faker->numberBetween(1, 24),
            'tinggi_bibit_cm' => $this->faker->numberBetween(15, 150),
            'stok_bibit' => $this->faker->numberBetween(50, 2000),
        ];
    }
}
