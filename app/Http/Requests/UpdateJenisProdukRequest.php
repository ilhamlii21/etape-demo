<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\MetodePerbanyakan;
use App\Enums\PolaPanen;
use App\Enums\TipeJenisProduk;
use App\Models\JenisProduk;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateJenisProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->kelolaWilayah() ?? false;
    }

    /**
     * Model jenis produk dari route binding, atau null jika parameter
     * bukan model (mis. tautan rusak) — validasi lalu memakai aturan netral.
     */
    private function jenisProdukDariRoute(): ?JenisProduk
    {
        $param = $this->route('jenis_produk');

        return $param instanceof JenisProduk ? $param : null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $tipe = $this->jenisProdukDariRoute()?->type?->value;
        $adalahTanaman = $tipe === TipeJenisProduk::TANAMAN->value;
        $adalahBibitPohon = $tipe === TipeJenisProduk::BIBIT_POHON->value;

        return [
            'kategori_produk_id' => ['required', 'string', 'exists:kategori_produk,id'],
            'nama_jenis' => ['required', 'string', 'max:255'],
            // JenisTanaman: durasi & pola panen wajib; JenisBibitPohon: dilarang.
            'durasi_panen_hari' => [
                'nullable', Rule::requiredIf($adalahTanaman),
                Rule::prohibitedIf($adalahBibitPohon), 'integer', 'min:1',
            ],
            'pola_panen' => [
                'nullable', Rule::requiredIf($adalahTanaman),
                Rule::prohibitedIf($adalahBibitPohon), Rule::enum(PolaPanen::class),
            ],
            'interval_panen_hari' => [
                'nullable', 'required_if:pola_panen,'.PolaPanen::PANEN_BERULANG->value,
                Rule::prohibitedIf($adalahBibitPohon), 'integer', 'min:1',
            ],
            'jumlah_interval' => [
                'nullable', 'required_if:pola_panen,'.PolaPanen::PANEN_BERULANG->value,
                Rule::prohibitedIf($adalahBibitPohon), 'integer', 'min:1',
            ],
            // JenisBibitPohon: metode perbanyakan wajib; JenisTanaman: dilarang.
            'metode_perbanyakan' => [
                'nullable', Rule::requiredIf($adalahBibitPohon),
                Rule::prohibitedIf($adalahTanaman), Rule::enum(MetodePerbanyakan::class),
            ],
        ];
    }
}
