<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreHasilPanenManualRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User|null $user */
        $user = $this->user();

        if (! $user) {
            return false;
        }

        return in_array($user->role, ['super_admin', 'admin_pusat', 'admin_chapter'], true);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'petani_id' => ['required', 'string', 'uuid', 'exists:user,id'],
            'lahan_id' => ['required', 'string', 'uuid', 'exists:lahan,id'],
            'penanaman_id' => ['required', 'string', 'uuid', 'exists:penanaman,id'],
            'tanggal_laporan' => ['required', 'date', 'before_or_equal:today'],
            'jumlah_panen' => ['required', 'integer', 'min:1'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'petani_id.required' => 'Petani mitra wajib dipilih.',
            'petani_id.exists' => 'Petani mitra tidak ditemukan.',
            'lahan_id.required' => 'Lahan pertanian wajib dipilih.',
            'lahan_id.exists' => 'Lahan pertanian tidak valid.',
            'penanaman_id.required' => 'Siklus tanam wajib dipilih.',
            'penanaman_id.exists' => 'Siklus tanam tidak valid.',
            'tanggal_laporan.required' => 'Tanggal panen wajib diisi.',
            'tanggal_laporan.before_or_equal' => 'Tanggal panen tidak boleh melebihi hari ini.',
            'jumlah_panen.required' => 'Jumlah hasil panen wajib diisi.',
            'jumlah_panen.min' => 'Jumlah hasil panen minimal 1 Kg.',
            'foto.image' => 'Berkas bukti panen harus berupa gambar.',
            'foto.mimes' => 'Format foto harus berupa JPG, JPEG, PNG, atau WEBP.',
            'foto.max' => 'Ukuran foto maksimal 2 MB.',
        ];
    }

    /**
     * Validasi invariant relasi dan batas wilayah peran admin.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v): void {
            /** @var User|null $user */
            $user = $this->user();
            if (! $user) {
                return;
            }

            $petaniId = (string) $this->input('petani_id');
            $lahanId = (string) $this->input('lahan_id');
            $penanamanId = (string) $this->input('penanaman_id');

            $petani = User::find($petaniId);
            if ($petani && $petani->role !== 'petani') {
                $v->errors()->add('petani_id', 'Pengguna yang dipilih bukan berstatus Petani Mitra.');
            }

            $lahan = Lahan::with('kecamatan')->find($lahanId);
            if ($lahan) {
                if ($lahan->user_id !== $petaniId) {
                    $v->errors()->add('lahan_id', 'Lahan yang dipilih tidak dimiliki oleh petani mitra terkait.');
                }

                if ($user->role === 'admin_chapter') {
                    $chapterId = $lahan->kecamatan?->chapter_pasar_id;
                    if ($chapterId !== $user->chapter_pasar_id) {
                        $v->errors()->add('lahan_id', 'Anda tidak memiliki hak akses mencatat hasil panen di luar chapter Anda.');
                    }
                }
            }

            $penanaman = Penanaman::find($penanamanId);
            if ($penanaman && $penanaman->lahan_id !== $lahanId) {
                $v->errors()->add('penanaman_id', 'Siklus tanam yang dipilih tidak berada pada lahan terkait.');
            }
        });
    }
}
