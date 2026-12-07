<?php

namespace Database\Factories;

use App\Enums\StatusPengajuan;
use App\Enums\TipePengajuan;
use App\Models\Pengajuan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pengajuan>
 */
class PengajuanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'disetujuiOleh' => null,
            'tipe_pengajuan' => $this->faker->randomElement(TipePengajuan::cases()),
            'status' => StatusPengajuan::DIAJUKAN,
            'resolved_at' => null,
        ];
    }
}
