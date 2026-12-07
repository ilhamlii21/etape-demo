<?php

declare(strict_types=1);

namespace App\Services;

use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class FotoService
{
    /**
     * Simpan file gambar ke disk public dalam format WebP.
     */
    public function simpan(UploadedFile $file, string $folder, string $nama): string
    {
        $folder = trim($folder, '/');
        $nama = trim($nama, '/');

        $webpData = $this->konversiKeWebp($file);

        if ($webpData !== null) {
            $path = "{$folder}/{$nama}.webp";
            Storage::disk('public')->put($path, $webpData);

            return Storage::disk('public')->url($path);
        }

        $extension = $file->getClientOriginalExtension() ?: $file->extension();
        $filename = "{$nama}.{$extension}";
        $path = $file->storeAs($folder, $filename, 'public');

        return Storage::disk('public')->url((string) $path);
    }

    /**
     * Ganti file lama dengan file baru (hapus file lama jika ada).
     */
    public function ganti(UploadedFile $file, string $folder, string $nama, ?string $urlLama): string
    {
        if ($urlLama !== null && $urlLama !== '') {
            $this->hapus($urlLama);
        }

        return $this->simpan($file, $folder, $nama);
    }

    /**
     * Hapus file gambar dari disk public berdasarkan URL publik.
     */
    public function hapus(?string $url): void
    {
        if ($url === null || $url === '') {
            return;
        }

        $parsedPath = parse_url($url, PHP_URL_PATH);
        if (! is_string($parsedPath) || $parsedPath === '') {
            return;
        }

        $storageUrl = Storage::disk('public')->url('');
        $storagePath = (string) parse_url($storageUrl, PHP_URL_PATH);
        $basePath = rtrim($storagePath, '/');

        $relativePath = $parsedPath;
        if ($basePath !== '' && str_starts_with($relativePath, $basePath)) {
            $relativePath = substr($relativePath, strlen($basePath));
        } else {
            $relativePath = (string) preg_replace('#^/?storage/#', '', $relativePath);
        }

        $relativePath = ltrim($relativePath, '/');
        if ($relativePath !== '') {
            Storage::disk('public')->delete($relativePath);
        }
    }

    /**
     * Konversi file gambar menjadi format binary WebP menggunakan modul GD.
     */
    protected function konversiKeWebp(UploadedFile $file): ?string
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            Log::warning('FotoService: ekstensi GD atau fungsi imagewebp tidak tersedia, menyimpan dalam format asli.', [
                'file' => $file->getClientOriginalName(),
            ]);

            return null;
        }

        $content = file_get_contents($file->getRealPath());
        if ($content === false) {
            return null;
        }

        $image = @imagecreatefromstring($content);
        if (! $image instanceof GdImage) {
            return null;
        }

        imagepalettetotruecolor($image);
        imagealphablending($image, true);
        imagesavealpha($image, true);

        ob_start();
        $success = imagewebp($image, null, 60);
        $data = ob_get_clean();

        if (! $success || ! is_string($data) || $data === '') {
            return null;
        }

        return $data;
    }
}
