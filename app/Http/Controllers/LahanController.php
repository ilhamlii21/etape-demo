<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Lahan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LahanController extends Controller
{
    /**
     * Menyimpan data Lahan baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_lahan' => ['nullable', 'string', 'max:255'],
            'kecamatan_id' => ['required', 'exists:kecamatan,id'],
            'user_id' => ['required', 'exists:user,id'],
            'luas_lahan' => ['required', 'numeric', 'min:0.01'],
            'kapasitas' => ['nullable', 'integer', 'min:0'],
            'status_lahan' => ['nullable', 'in:aktif,inaktif,belum_verifikasi'],
        ]);

        Lahan::create($validated);

        return redirect()->back()->with('success', 'Lahan baru berhasil didaftarkan.');
    }

    /**
     * Memperbarui data Lahan.
     */
    public function update(Request $request, Lahan $lahan): RedirectResponse
    {
        $validated = $request->validate([
            'nama_lahan' => ['nullable', 'string', 'max:255'],
            'kecamatan_id' => ['required', 'exists:kecamatan,id'],
            'user_id' => ['required', 'exists:user,id'],
            'luas_lahan' => ['required', 'numeric', 'min:0.01'],
            'kapasitas' => ['nullable', 'integer', 'min:0'],
            'status_lahan' => ['nullable', 'in:aktif,inaktif,belum_verifikasi'],
        ]);

        $lahan->update($validated);

        return redirect()->back()->with('success', 'Data Lahan berhasil diperbarui.');
    }

    /**
     * Menghapus data Lahan.
     */
    public function destroy(Lahan $lahan): RedirectResponse
    {
        $lahan->delete();

        return redirect()->back()->with('success', 'Lahan berhasil dihapus.');
    }
}
