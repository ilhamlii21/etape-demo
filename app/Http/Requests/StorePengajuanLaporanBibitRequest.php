<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Models\BibitPohon;
use Illuminate\Foundation\Http\FormRequest;

class StorePengajuanLaporanBibitRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->ajukanPengajuan()) {
            return false;
        }

        $bibitId = (string) $this->input('bibit_id');
        $bibit = BibitPohon::with('lahan')->find($bibitId);

        return (bool) (
            $bibit
            && $bibit->lahan
            && $bibit->lahan->user_id === $user->id
            && $bibit->lahan->status_lahan === StatusLahan::AKTIF
        );
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'bibit_id' => ['required', 'string', 'exists:bibit_pohon,id'],
            'lahan_id' => ['nullable', 'string', 'exists:lahan,id'],
            'tanggal_laporan' => ['nullable', 'date'],
            'foto_url' => ['nullable', 'string', 'url:http,https', 'max:2048'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
