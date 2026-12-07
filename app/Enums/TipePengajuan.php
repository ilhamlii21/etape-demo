<?php

declare(strict_types=1);

namespace App\Enums;

enum TipePengajuan: string
{
    case LAPORAN_PANEN = 'laporan_panen';
    case LAPORAN_TANAM = 'laporan_tanam';
    case PERUBAHAN_DATA = 'perubahan_data';
    case LAPORAN_BIBIT = 'laporan_bibit';

    public function label(): string
    {
        return match ($this) {
            self::LAPORAN_PANEN => 'Laporan Panen',
            self::LAPORAN_TANAM => 'Laporan Tanam',
            self::PERUBAHAN_DATA => 'Perubahan Data',
            self::LAPORAN_BIBIT => 'Laporan Bibit',
        };
    }
}
