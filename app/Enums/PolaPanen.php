<?php

declare(strict_types=1);

namespace App\Enums;

enum PolaPanen: string
{
    case SEKALI_PANEN = 'sekali_panen';
    case PANEN_BERULANG = 'panen_berulang';

    public function label(): string
    {
        return match ($this) {
            self::SEKALI_PANEN => 'Sekali Panen',
            self::PANEN_BERULANG => 'Panen Berulang',
        };
    }
}
