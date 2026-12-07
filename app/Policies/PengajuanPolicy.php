<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Pengajuan;
use App\Models\User;

class PengajuanPolicy
{
    public function approve(User $user, Pengajuan $pengajuan): bool
    {
        if (in_array($user->role, ['super_admin', 'admin_pusat'], true)) {
            return true;
        }

        if ($user->role === 'admin_chapter') {
            return $user->chapter_pasar_id !== null
                && $this->resolveChapterId($pengajuan) === $user->chapter_pasar_id;
        }

        return false;
    }

    public function reject(User $user, Pengajuan $pengajuan): bool
    {
        return $this->approve($user, $pengajuan);
    }

    private function resolveChapterId(Pengajuan $pengajuan): ?string
    {
        if ($pengajuan->user?->chapter_pasar_id) {
            return $pengajuan->user->chapter_pasar_id;
        }

        if ($pengajuan->laporanPanen?->penanaman?->lahan?->kecamatan) {
            return $pengajuan->laporanPanen->penanaman->lahan->kecamatan->chapter_pasar_id;
        }

        if ($pengajuan->laporanTanam?->lahan?->kecamatan) {
            return $pengajuan->laporanTanam->lahan->kecamatan->chapter_pasar_id;
        }

        if ($pengajuan->laporanBibit?->lahan?->kecamatan) {
            return $pengajuan->laporanBibit->lahan->kecamatan->chapter_pasar_id;
        }

        return null;
    }
}
