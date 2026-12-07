<?php

namespace Database\Factories;

use App\Enums\SumberPencatatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LaporanPanen>
 */
class LaporanPanenFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'pengajuan_id' => Pengajuan::factory(),
            'penanaman_id' => Penanaman::factory(),
            'lahan_id' => Lahan::factory(),
            'tanggal_laporan' => $this->faker->date(),
            'jumlah_panen' => $this->faker->numberBetween(50, 5000), // kg
            'foto_url' => $this->faker->imageUrl(),
            'catatan' => $this->faker->sentence(),
            'sumber_pencatatan' => SumberPencatatan::PETANI,
        ];
    }
}
