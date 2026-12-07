<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function managePetani(User $actor, User $target): bool
    {
        if ($target->role !== 'petani') {
            return false;
        }

        if (in_array($actor->role, ['super_admin', 'admin_pusat'], true)) {
            return true;
        }

        if ($actor->role === 'admin_chapter') {
            return $actor->chapter_pasar_id !== null
                && $target->chapter_pasar_id === $actor->chapter_pasar_id;
        }

        return false;
    }
}
