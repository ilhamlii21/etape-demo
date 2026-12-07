<?php

declare(strict_types=1);

namespace App\Enums;

enum SumberPencatatan: string
{
    case PETANI = 'petani';
    case ADMIN = 'admin';

    public function label(): string
    {
        return match ($this) {
            self::PETANI => 'Laporan Petani',
            self::ADMIN => 'Input Manual Admin',
        };
    }
}
