<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\BibitPohon;
use App\Models\User;

class BibitPohonPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, BibitPohon $bibit): bool
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat' => true,
            'admin_chapter' => $user->chapter_pasar_id !== null
                && $bibit->lahan?->kecamatan?->chapter_pasar_id === $user->chapter_pasar_id,
            'petani' => $bibit->lahan?->user_id === $user->id,
        };
    }

    public function create(User $user): bool
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat', 'admin_chapter' => true,
            'petani' => false,
        };
    }

    public function update(User $user, BibitPohon $bibit): bool
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat' => true,
            'admin_chapter' => $user->chapter_pasar_id !== null
                && $bibit->lahan?->kecamatan?->chapter_pasar_id === $user->chapter_pasar_id,
            'petani' => false,
        };
    }

    public function delete(User $user, BibitPohon $bibit): bool
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat' => true,
            'admin_chapter', 'petani' => false,
        };
    }
}
