<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\BibitPohon;
use App\Models\Lahan;
use App\Models\LaporanBibit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LaporanBibit>
 */
class LaporanBibitFactory extends Factory
{
    protected $model = LaporanBibit::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lahan_id' => Lahan::factory(),
            'bibit_id' => BibitPohon::factory(),
            'tanggal_laporan' => fake()->date(),
            'foto_url' => fake()->imageUrl(),
            'catatan' => fake()->sentence(),
        ];
    }
}
