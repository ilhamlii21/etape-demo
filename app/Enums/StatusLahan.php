<?php

declare(strict_types=1);

namespace App\Enums;

enum StatusLahan: string
{
    case AKTIF = 'aktif';
    case INAKTIF = 'inaktif';
    case BELUM_VERIFIKASI = 'belum_verifikasi';

    public function label(): string
    {
        return match ($this) {
            self::AKTIF => 'Aktif',
            self::INAKTIF => 'Inaktif',
            self::BELUM_VERIFIKASI => 'Belum Verifikasi',
        };
    }
}
