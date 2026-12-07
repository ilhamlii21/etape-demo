<?php

namespace Database\Factories;

use App\Models\Bidang;
use App\Models\SubBidang;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SubBidang>
 */
class SubBidangFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'bidang_id' => Bidang::factory(),
            'nama_sub_bidang' => $this->faker->words(2, true),
        ];
    }
}
