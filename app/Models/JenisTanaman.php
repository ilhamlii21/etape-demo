<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PolaPanen;
use App\Enums\TipeJenisProduk;
use Database\Factories\JenisTanamanFactory;
use Illuminate\Database\Eloquent\Attributes\UseFactory;

/**
 * JenisTanaman: jenis produk tanaman pangan/hortikultura.
 * Progress panen dihitung dari durasi_panen_hari; untuk pola panen berulang
 * gunakan interval_panen_hari untuk estimasi panen berikutnya dan batasi siklus
 * dengan jumlah_interval.
 *
 * @property int|null $durasi_panen_hari
 * @property PolaPanen|null $pola_panen
 * @property int|null $interval_panen_hari
 * @property int|null $jumlah_interval
 */
#[UseFactory(JenisTanamanFactory::class)]
class JenisTanaman extends JenisProduk
{
    public const TipeJenisProduk TIPE = TipeJenisProduk::TANAMAN;

    /** Default diskriminator STI agar type selalu terisi walpa event model dimatikan (mis. seeder). */
    protected $attributes = ['type' => TipeJenisProduk::TANAMAN->value];
}
