<?php

namespace Database\Factories;

use App\Models\JenisTanaman;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory dasar JenisProduk — didelegasikan ke subclass JenisTanaman
 * karena kelas dasar abstrak (STI) tidak bisa diinstansiasi langsung.
 *
 * @extends Factory<JenisTanaman>
 */
class JenisProdukFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return JenisTanaman::factory()->definition();
    }
}
