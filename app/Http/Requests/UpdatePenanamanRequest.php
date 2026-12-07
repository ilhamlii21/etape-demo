<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Models\JenisProduk;
use App\Models\Lahan;
use App\Models\Penanaman;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePenanamanRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (empty($this->nama_jenis) && ! empty($this->jenis_id)) {
            $jp = JenisProduk::find((string) $this->jenis_id);
            if ($jp) {
                $this->merge([
                    'nama_jenis' => $jp->nama_jenis,
                ]);
            }
        }
    }

    public function authorize(): bool
    {
        $user = $this->user();
        $penanaman = $this->route('penanaman');

        if (! $user || ! ($penanaman instanceof Penanaman)) {
            return false;
        }

        if (! $user->can('update', $penanaman)) {
            return false;
        }

        $lahanId = (string) $this->input('lahan_id');
        $lahan = Lahan::find($lahanId);

        return (bool) ($lahan && $lahan->status_lahan === StatusLahan::AKTIF);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'lahan_id' => ['required', 'string', 'exists:lahan,id'],
            'jenis_id' => ['required', 'string', 'exists:jenis_produk,id'],
            'nama_jenis' => ['required', 'string', 'max:255'],
            'tanggal_tanam' => ['required', 'date'],
            'populasi' => ['required', 'integer', 'min:1'],
        ];
    }
}
