<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    /**
     * Menyimpan akun admin baru (Super Admin, Admin Pusat, Admin Chapter).
     */
    public function store(Request $request): RedirectResponse
    {
        if (! $request->user()?->kelolaAkunAdmin()) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola akun admin.');
        }

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:user'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['super_admin', 'admin_pusat', 'admin_chapter'])],
            'chapter_pasar_id' => ['nullable', 'exists:chapter_pasar,id'],
            'kontak' => ['nullable', 'string', 'max:50'],
        ]);

        $user = User::create([
            'nama' => $validated['nama'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'chapter_pasar_id' => $validated['role'] === 'admin_chapter' ? $validated['chapter_pasar_id'] : null,
            'kontak' => $validated['kontak'] ?? null,
        ]);

        $user->forceFill(['role' => $validated['role']])->save();

        return redirect()->back()->with('success', 'Akun Admin berhasil didaftarkan.');
    }

    /**
     * Memperbarui akun admin.
     */
    public function update(Request $request, User $admin): RedirectResponse
    {
        if (! $request->user()?->kelolaAkunAdmin()) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola akun admin.');
        }

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('user')->ignore($admin->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', Rule::in(['super_admin', 'admin_pusat', 'admin_chapter'])],
            'chapter_pasar_id' => ['nullable', 'exists:chapter_pasar,id'],
            'kontak' => ['nullable', 'string', 'max:50'],
        ]);

        if ($admin->id === $request->user()->id && $validated['role'] !== $admin->role) {
            return redirect()->back()->with('error', 'Tidak dapat mengubah peran akun Anda sendiri.');
        }

        $updateData = [
            'nama' => $validated['nama'],
            'email' => $validated['email'],
            'chapter_pasar_id' => $validated['role'] === 'admin_chapter' ? ($validated['chapter_pasar_id'] ?? null) : null,
            'kontak' => $validated['kontak'] ?? null,
        ];

        if (! empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $admin->update($updateData);
        $admin->forceFill(['role' => $validated['role']])->save();

        return redirect()->back()->with('success', 'Akun Admin berhasil diperbarui.');
    }

    /**
     * Menghapus akun admin.
     */
    public function destroy(Request $request, User $admin): RedirectResponse
    {
        if (! $request->user()?->kelolaAkunAdmin()) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola akun admin.');
        }

        if ($admin->id === auth()->id()) {
            return redirect()->back()->with('error', 'Tidak dapat menghapus akun Anda sendiri.');
        }

        $admin->delete();

        return redirect()->back()->with('success', 'Akun Admin berhasil dihapus.');
    }
}
