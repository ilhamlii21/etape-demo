<?php

declare(strict_types=1);

namespace App\Enums;

enum TipeJenisProduk: string
{
    case TANAMAN = 'tanaman';
    case BIBIT_POHON = 'bibit_pohon';

    public function label(): string
    {
        return match ($this) {
            self::TANAMAN => 'Tanaman',
            self::BIBIT_POHON => 'Bibit Pohon',
        };
    }
}
