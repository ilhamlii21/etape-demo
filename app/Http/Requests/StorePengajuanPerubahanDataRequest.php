<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Penanaman;
use Illuminate\Foundation\Http\FormRequest;

class StorePengajuanPerubahanDataRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->ajukanPengajuan()) {
            return false;
        }

        $penanamanId = (string) $this->input('penanaman_id');
        $penanaman = Penanaman::with('lahan')->find($penanamanId);

        return $penanaman && $penanaman->lahan && $penanaman->lahan->user_id === $user->id;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'penanaman_id' => ['required', 'string', 'exists:penanaman,id'],
            'data_baru' => ['required', 'array'],
            'data_baru.nama_jenis' => ['nullable', 'string', 'max:255'],
            'data_baru.jenis_id' => ['nullable', 'string', 'exists:jenis_produk,id'],
            'data_baru.tanggal_tanam' => ['nullable', 'date'],
            'data_baru.populasi' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
