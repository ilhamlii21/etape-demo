<?php

namespace Database\Factories;

use App\Models\ChapterPasar;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChapterPasar>
 */
class ChapterPasarFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nama' => $this->faker->city().' Chapter',
        ];
    }
}
