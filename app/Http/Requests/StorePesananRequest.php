<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->buatPesanan() ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.produk_katalog_id' => ['required', 'string', 'uuid', 'exists:produk_katalog,id'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Daftar item pesanan tidak boleh kosong.',
            'items.min' => 'Pilih minimal satu produk untuk dipesan.',
            'items.*.produk_katalog_id.required' => 'Produk katalog wajib dipilih.',
            'items.*.produk_katalog_id.exists' => 'Produk katalog yang dipilih tidak valid.',
            'items.*.jumlah.required' => 'Jumlah pesanan wajib diisi.',
            'items.*.jumlah.min' => 'Jumlah pesanan minimal 1 unit.',
        ];
    }
}
