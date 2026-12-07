<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateKategoriProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->kelolaWilayah() ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'sub_bidang_id' => ['required', 'uuid', 'exists:sub_bidang,id'],
            'nama_kategori' => ['required', 'string', 'max:255'],
        ];
    }
}
