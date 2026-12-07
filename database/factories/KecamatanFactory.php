<?php

namespace Database\Factories;

use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Kecamatan>
 */
class KecamatanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'chapter_pasar_id' => ChapterPasar::factory(),
            'nama' => 'Kecamatan '.$this->faker->city(),
        ];
    }
}
