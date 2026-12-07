<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Http\Requests\StorePenanamanRequest;
use App\Http\Requests\UpdatePenanamanRequest;
use App\Models\Penanaman;
use App\Services\Sigaokmas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SiklusTanamController extends Controller
{
    public function store(StorePenanamanRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $status = ($user && in_array($user->role, ['super_admin', 'admin_pusat', 'admin_chapter'], true))
            ? StatusPenanaman::DISETUJUI
            : StatusPenanaman::DIAJUKAN;

        Penanaman::create([
            ...$validated,
            'status' => $status,
        ]);

        return redirect()->back()->with('success', 'Penanaman berhasil ditambahkan.');
    }

    public function update(UpdatePenanamanRequest $request, Penanaman $penanaman): RedirectResponse
    {
        $penanaman->update($request->validated());

        return redirect()->back()->with('success', 'Data Penanaman berhasil diperbarui.');
    }

    public function destroy(Request $request, Penanaman $penanaman): RedirectResponse
    {
        if (! $request->user()?->can('delete', $penanaman)) {
            abort(403, 'Anda tidak memiliki hak akses untuk menghapus data penanaman ini.');
        }

        $penanaman->delete();

        return redirect()->back()->with('success', 'Data Penanaman berhasil dihapus.');
    }

    public function sigaokmas(Sigaokmas $sigaokmas): RedirectResponse
    {
        return redirect()->away($sigaokmas->bukaSigaokmas());
    }
}
