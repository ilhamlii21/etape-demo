<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Kecamatan;
use App\Services\FotoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

class KecamatanController extends Controller
{
    /**
     * Menyimpan Kecamatan baru.
     */
    public function store(Request $request, FotoService $fotoService): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'chapter_pasar_id' => ['required', 'exists:chapter_pasar,id'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $kecamatan = Kecamatan::create([
            'nama' => $validated['nama'],
            'chapter_pasar_id' => $validated['chapter_pasar_id'],
        ]);

        // Unggah foto jika disertakan
        if ($request->hasFile('foto')) {
            /** @var UploadedFile $file */
            $file = $request->file('foto');
            $kecamatan->foto_url = $fotoService->simpan(
                $file,
                folder: 'kecamatan/'.$kecamatan->id,
                nama: 'foto',
            );
            $kecamatan->save();
        }

        return redirect()->back()->with('success', 'Kecamatan berhasil ditambahkan.');
    }

    /**
     * Memperbarui data Kecamatan.
     */
    public function update(Request $request, Kecamatan $kecamatan): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'chapter_pasar_id' => ['required', 'exists:chapter_pasar,id'],
        ]);

        $kecamatan->update($validated);

        return redirect()->back()->with('success', 'Data Kecamatan berhasil diperbarui.');
    }

    /**
     * Mengunggah atau mengganti foto Kecamatan.
     */
    public function uploadFoto(Request $request, Kecamatan $kecamatan, FotoService $fotoService): RedirectResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('foto');

        $kecamatan->foto_url = $fotoService->ganti(
            $file,
            folder: 'kecamatan/'.$kecamatan->id,
            nama: 'foto',
            urlLama: $kecamatan->foto_url,
        );
        $kecamatan->save();

        return redirect()->back()->with('success', 'Foto Kecamatan berhasil diperbarui.');
    }

    /**
     * Menghapus foto Kecamatan.
     */
    public function hapusFoto(Kecamatan $kecamatan, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($kecamatan->foto_url);
        $kecamatan->foto_url = null;
        $kecamatan->save();

        return redirect()->back()->with('success', 'Foto Kecamatan berhasil dihapus.');
    }

    /**
     * Menghapus Kecamatan beserta foto-nya dari disk.
     */
    public function destroy(Kecamatan $kecamatan, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($kecamatan->foto_url);
        $kecamatan->delete();

        return redirect()->back()->with('success', 'Kecamatan berhasil dihapus.');
    }
}
