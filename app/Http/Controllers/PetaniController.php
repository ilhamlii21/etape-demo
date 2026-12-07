<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class PetaniController extends Controller
{
    /**
     * Menyimpan data Petani baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $rules = [
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:user'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'kontak' => ['nullable', 'string', 'max:50'],
            'kelompok_tani' => ['nullable', 'string', 'max:255'],
        ];

        // Jika SuperAdmin atau AdminPusat, chapter_pasar_id wajib dipilih
        if ($user && ($user->role === 'super_admin' || $user->role === 'admin_pusat')) {
            $rules['chapter_pasar_id'] = ['required', 'exists:chapter_pasar,id'];
        }

        $validated = $request->validate($rules);

        // Jika AdminChapter, otomatis assign chapter_pasar_id dari admin
        $chapterPasarId = ($user && $user->role === 'admin_chapter')
            ? $user->chapter_pasar_id
            : ($validated['chapter_pasar_id'] ?? null);

        $user = User::create([
            'nama' => $validated['nama'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'kontak' => $validated['kontak'] ?? null,
            'chapter_pasar_id' => $chapterPasarId,
            'kelompok_tani' => $validated['kelompok_tani'] ?? null,
        ]);

        $user->forceFill(['role' => 'petani'])->save();

        return redirect()->back()->with('success', 'Akun Petani berhasil didaftarkan.');
    }

    /**
     * Memperbarui data Petani.
     */
    public function update(Request $request, User $petani): RedirectResponse
    {
        if (! $request->user()?->can('managePetani', $petani)) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengubah data petani ini.');
        }

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('user')->ignore($petani->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'kontak' => ['nullable', 'string', 'max:50'],
            'chapter_pasar_id' => ['nullable', 'exists:chapter_pasar,id'],
            'kelompok_tani' => ['nullable', 'string', 'max:255'],
        ]);

        $updateData = [
            'nama' => $validated['nama'],
            'email' => $validated['email'],
            'kontak' => $validated['kontak'] ?? null,
            'kelompok_tani' => $validated['kelompok_tani'] ?? null,
        ];

        if (isset($validated['chapter_pasar_id'])) {
            $updateData['chapter_pasar_id'] = $validated['chapter_pasar_id'];
        }

        if (! empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $petani->update($updateData);

        return redirect()->back()->with('success', 'Data Petani berhasil diperbarui.');
    }

    /**
     * Menghapus data Petani.
     */
    public function destroy(Request $request, User $petani): RedirectResponse
    {
        if (! $request->user()?->can('managePetani', $petani)) {
            abort(403, 'Anda tidak memiliki hak akses untuk menghapus akun petani ini.');
        }

        $petani->delete();

        return redirect()->back()->with('success', 'Akun Petani berhasil dihapus.');
    }
}
