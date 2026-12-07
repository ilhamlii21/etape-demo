<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Enums\TipeJenisProduk;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreJenisProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->kelolaWilayah() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(TipeJenisProduk::class)],
            'kategori_produk_id' => ['required', 'string', 'exists:kategori_produk,id'],
            'nama_jenis' => ['required', 'string', 'max:255'],
            // JenisTanaman: durasi & pola panen wajib; JenisBibitPohon: dilarang.
            'durasi_panen_hari' => [
                'nullable', 'required_if:type,'.TipeJenisProduk::TANAMAN->value,
                'prohibited_if:type,'.TipeJenisProduk::BIBIT_POHON->value, 'integer', 'min:1',
            ],
            'pola_panen' => [
                'nullable', 'required_if:type,'.TipeJenisProduk::TANAMAN->value,
                'prohibited_if:type,'.TipeJenisProduk::BIBIT_POHON->value, Rule::enum(PolaPanen::class),
            ],
            'interval_panen_hari' => [
                'nullable', 'required_if:pola_panen,'.PolaPanen::PANEN_BERULANG->value,
                'prohibited_if:type,'.TipeJenisProduk::BIBIT_POHON->value, 'integer', 'min:1',
            ],
            'jumlah_interval' => [
                'nullable', 'required_if:pola_panen,'.PolaPanen::PANEN_BERULANG->value,
                'prohibited_if:type,'.TipeJenisProduk::BIBIT_POHON->value, 'integer', 'min:1',
            ],
            // JenisBibitPohon: metode perbanyakan wajib; JenisTanaman: dilarang.
            'metode_perbanyakan' => [
                'nullable', 'required_if:type,'.TipeJenisProduk::BIBIT_POHON->value,
                'prohibited_if:type,'.TipeJenisProduk::TANAMAN->value, Rule::enum(MetodePerbanyakan::class),
            ],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
