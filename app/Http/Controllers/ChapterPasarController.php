<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use App\Models\User;
use App\Services\FotoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class ChapterPasarController extends Controller
{
    /**
     * Menyimpan data Chapter Pasar baru ke database beserta penugasan kecamatan & admin.
     */
    public function store(Request $request, FotoService $fotoService): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kecamatan_ids' => ['nullable', 'array'],
            'kecamatan_ids.*' => ['exists:kecamatan,id'],
            'admin_user_id' => ['nullable', 'exists:user,id'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        DB::transaction(function () use ($validated, $request, $fotoService) {
            // 1. Buat Chapter Pasar baru
            $chapter = ChapterPasar::create([
                'nama' => $validated['nama'],
            ]);

            // 2. Hubungkan kecamatan yang dipilih ke chapter ini jika ada
            if (! empty($validated['kecamatan_ids'])) {
                Kecamatan::whereIn('id', $validated['kecamatan_ids'])
                    ->update(['chapter_pasar_id' => $chapter->id]);
            }

            // 3. Tugaskan admin penanggung jawab ke chapter ini jika dipilih
            if (! empty($validated['admin_user_id'])) {
                User::where('id', $validated['admin_user_id'])
                    ->update(['chapter_pasar_id' => $chapter->id]);
            }

            // 4. Unggah foto jika disertakan
            if ($request->hasFile('foto')) {
                /** @var UploadedFile $file */
                $file = $request->file('foto');
                $chapter->foto_url = $fotoService->simpan(
                    $file,
                    folder: 'chapter-pasar/'.$chapter->id,
                    nama: 'foto',
                );
                $chapter->save();
            }
        });

        return redirect()->back()->with('success', 'Chapter Pasar berhasil ditambahkan.');
    }

    /**
     * Memperbarui data Chapter Pasar.
     */
    public function update(Request $request, ChapterPasar $chapterPasar): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kecamatan_ids' => ['nullable', 'array'],
            'kecamatan_ids.*' => ['exists:kecamatan,id'],
            'admin_user_id' => ['nullable', 'exists:user,id'],
        ]);

        DB::transaction(function () use ($chapterPasar, $validated) {
            $chapterPasar->update([
                'nama' => $validated['nama'],
            ]);

            if (isset($validated['kecamatan_ids'])) {
                // Update relasi kecamatan
                Kecamatan::where('chapter_pasar_id', $chapterPasar->id)
                    ->whereNotIn('id', $validated['kecamatan_ids'])
                    ->update(['chapter_pasar_id' => null]);

                Kecamatan::whereIn('id', $validated['kecamatan_ids'])
                    ->update(['chapter_pasar_id' => $chapterPasar->id]);
            }

            if (! empty($validated['admin_user_id'])) {
                User::where('id', $validated['admin_user_id'])
                    ->update(['chapter_pasar_id' => $chapterPasar->id]);
            }
        });

        return redirect()->back()->with('success', 'Data Chapter Pasar berhasil diperbarui.');
    }

    /**
     * Mengunggah atau mengganti foto Chapter Pasar.
     */
    public function uploadFoto(Request $request, ChapterPasar $chapterPasar, FotoService $fotoService): RedirectResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('foto');

        $chapterPasar->foto_url = $fotoService->ganti(
            $file,
            folder: 'chapter-pasar/'.$chapterPasar->id,
            nama: 'foto',
            urlLama: $chapterPasar->foto_url,
        );
        $chapterPasar->save();

        return redirect()->back()->with('success', 'Foto Chapter Pasar berhasil diperbarui.');
    }

    /**
     * Menghapus foto Chapter Pasar.
     */
    public function hapusFoto(ChapterPasar $chapterPasar, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($chapterPasar->foto_url);
        $chapterPasar->foto_url = null;
        $chapterPasar->save();

        return redirect()->back()->with('success', 'Foto Chapter Pasar berhasil dihapus.');
    }

    /**
     * Menghapus Chapter Pasar beserta foto-nya dari disk.
     */
    public function destroy(ChapterPasar $chapterPasar, FotoService $fotoService): RedirectResponse
    {
        $fotoService->hapus($chapterPasar->foto_url);
        $chapterPasar->delete();

        return redirect()->back()->with('success', 'Chapter Pasar berhasil dihapus.');
    }
}
