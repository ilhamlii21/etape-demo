<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\PolaPanen;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory untuk subclass JenisTanaman (type=tanaman).
 *
 * @extends Factory<JenisTanaman>
 */
class JenisTanamanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'kategori_produk_id' => KategoriProduk::factory(),
            'nama_jenis' => $this->faker->words(2, true),
            'durasi_panen_hari' => $this->faker->numberBetween(30, 180),
            'pola_panen' => PolaPanen::SEKALI_PANEN,
        ];
    }

    /**
     * State untuk tanaman dengan pola panen berulang.
     */
    public function panenBerulang(int $durasi = 60, int $interval = 14, int $jumlahInterval = 5): static
    {
        return $this->state(fn () => [
            'durasi_panen_hari' => $durasi,
            'pola_panen' => PolaPanen::PANEN_BERULANG,
            'interval_panen_hari' => $interval,
            'jumlah_interval' => $jumlahInterval,
        ]);
    }
}
