<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\StatusLahan;
use App\Enums\TipeJenisProduk;
use App\Models\Lahan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBibitPohonRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        if ($user->role === 'petani') {
            return false;
        }

        $lahanId = (string) $this->input('lahan_id');
        $lahan = Lahan::find($lahanId);
        if (! $lahan || $lahan->status_lahan !== StatusLahan::AKTIF) {
            return false;
        }

        if ($user->role === 'admin_chapter') {
            return $user->chapter_pasar_id !== null
                && $lahan->kecamatan?->chapter_pasar_id === $user->chapter_pasar_id;
        }

        return in_array($user->role, ['super_admin', 'admin_pusat'], true);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'lahan_id' => ['required', 'string', 'exists:lahan,id'],
            // Bibit pohon hanya boleh memakai jenis produk bertipe bibit pohon;
            // jenis tanaman tidak punya metode perbanyakan dan progresnya persen.
            'jenis_id' => [
                'required', 'string',
                Rule::exists('jenis_produk', 'id')->where('type', TipeJenisProduk::BIBIT_POHON->value),
            ],
            'nama_jenis' => ['required', 'string', 'max:255'],
            'umur_bulan' => ['required', 'integer', 'min:0'],
            'tinggi_bibit_cm' => ['required', 'numeric', 'min:0'],
            'stok_bibit' => ['required', 'integer', 'min:0'],
        ];
    }
}
