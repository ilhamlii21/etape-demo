<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBidangRequest extends FormRequest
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
            'nama_bidang' => ['required', 'string', 'max:255'],
        ];
    }
}
