<?php

declare(strict_types=1);

namespace App\Enums;

enum MetodePerbanyakan: string
{
    case BIBIT = 'bibit';
    case STEK = 'stek';
    case CANGKOK = 'cangkok';
    case OKULASI = 'okulasi';

    public function label(): string
    {
        return match ($this) {
            self::BIBIT => 'Bibit',
            self::STEK => 'Stek',
            self::CANGKOK => 'Cangkok',
            self::OKULASI => 'Okulasi',
        };
    }
}
