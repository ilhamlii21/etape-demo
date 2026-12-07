<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Models\Penanaman;
use Illuminate\Foundation\Http\FormRequest;

class StorePengajuanLaporanPanenRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->ajukanPengajuan()) {
            return false;
        }

        $penanamanId = (string) $this->input('penanaman_id');
        $penanaman = Penanaman::with('lahan')->find($penanamanId);

        return (bool) (
            $penanaman
            && $penanaman->lahan
            && $penanaman->lahan->user_id === $user->id
            && $penanaman->lahan->status_lahan === StatusLahan::AKTIF
        );
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'penanaman_id' => ['required', 'string', 'exists:penanaman,id'],
            'lahan_id' => ['nullable', 'string', 'exists:lahan,id'],
            'tanggal_laporan' => ['nullable', 'date'],
            'jumlah_panen' => ['required', 'numeric', 'min:0.01'],
            'foto_url' => ['nullable', 'string', 'url:http,https', 'max:2048'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
