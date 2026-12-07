<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Models\Lahan;
use App\Models\Penanaman;
use Illuminate\Foundation\Http\FormRequest;

class StorePengajuanLaporanTanamRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if (! $user || ! $user->ajukanPengajuan()) {
            return false;
        }

        if ($this->filled('penanaman_id')) {
            $penanamanId = (string) $this->input('penanaman_id');
            $penanaman = Penanaman::with('lahan')->find($penanamanId);

            return (bool) (
                $penanaman
                && $penanaman->lahan
                && $penanaman->lahan->user_id === $user->id
                && $penanaman->lahan->status_lahan === StatusLahan::AKTIF
            );
        }

        if ($this->filled('lahan_id')) {
            $lahanId = (string) $this->input('lahan_id');
            $lahan = Lahan::find($lahanId);

            return (bool) (
                $lahan
                && $lahan->user_id === $user->id
                && $lahan->status_lahan === StatusLahan::AKTIF
            );
        }

        return false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'penanaman_id' => ['nullable', 'string', 'exists:penanaman,id'],
            'jenis_id' => ['required_without:penanaman_id', 'nullable', 'string', 'exists:jenis_produk,id'],
            'lahan_id' => ['required_without:penanaman_id', 'nullable', 'string', 'exists:lahan,id'],
            'tanggal_laporan' => ['required', 'date'],
            'populasi' => ['nullable', 'integer', 'min:1'],
            'foto_url' => ['nullable', 'string', 'url:http,https', 'max:2048'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
