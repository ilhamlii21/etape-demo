<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MetodePerbanyakan;
use App\Enums\TipeJenisProduk;
use Database\Factories\JenisBibitPohonFactory;
use Illuminate\Database\Eloquent\Attributes\UseFactory;

/**
 * JenisBibitPohon: bibit pohon perkebunan.
 * Tidak punya durasi panen; memiliki metode_perbanyakan.
 *
 * @property MetodePerbanyakan|null $metode_perbanyakan
 */
#[UseFactory(JenisBibitPohonFactory::class)]
class JenisBibitPohon extends JenisProduk
{
    public const TipeJenisProduk TIPE = TipeJenisProduk::BIBIT_POHON;

    /** Default diskriminator STI agar type selalu terisi walpa event model dimatikan (mis. seeder). */
    protected $attributes = ['type' => TipeJenisProduk::BIBIT_POHON->value];
}
