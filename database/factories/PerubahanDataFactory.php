<?php

namespace Database\Factories;

use App\Models\Pengajuan;
use App\Models\PerubahanData;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PerubahanData>
 */
class PerubahanDataFactory extends Factory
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
            // Kolom di-cast 'array' oleh model, jadi kirim array mentah.
            // json_encode() di sini akan menyimpan string JSON yang ter-escape ganda.
            'data_lama' => ['luas_lahan' => 1500],
            'data_baru' => ['luas_lahan' => 2000],
        ];
    }
}
