<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Penanaman;
use App\Models\User;

class PenanamanPolicy
{
    public function update(User $user, Penanaman $penanaman): bool
    {
        return match ($user->role) {
            'super_admin', 'admin_pusat' => true,
            'admin_chapter' => $user->chapter_pasar_id !== null
                && $penanaman->lahan?->kecamatan?->chapter_pasar_id === $user->chapter_pasar_id,
            'petani' => $penanaman->lahan?->user_id === $user->id,
        };
    }

    public function delete(User $user, Penanaman $penanaman): bool
    {
        return $this->update($user, $penanaman);
    }
}
