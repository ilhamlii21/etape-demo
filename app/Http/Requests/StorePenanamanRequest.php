<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Models\JenisProduk;
use App\Models\Lahan;
use Illuminate\Foundation\Http\FormRequest;

class StorePenanamanRequest extends FormRequest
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
        if (! $user) {
            return false;
        }

        $lahanId = (string) $this->input('lahan_id');
        $lahan = Lahan::find($lahanId);
        if (! $lahan || $lahan->status_lahan !== StatusLahan::AKTIF) {
            return false;
        }

        if ($user->inputPenanaman()) {
            return $lahan->user_id === $user->id;
        }

        if ($user->role === 'admin_chapter') {
            return $user->chapter_pasar_id !== null
                && $lahan->kecamatan?->chapter_pasar_id === $user->chapter_pasar_id;
        }

        return $user->kelolaWilayah();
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
