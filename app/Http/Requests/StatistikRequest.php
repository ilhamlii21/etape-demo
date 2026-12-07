<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Services\StatistikPublikService;
use Illuminate\Foundation\Http\FormRequest;

class StatistikRequest extends FormRequest
{
    /** @var list<int>|null */
    private ?array $cachedTahunTersedia = null;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * Daftar tahun tersedia (urutan menurun) yang di-memoize selama siklus request.
     *
     * @return list<int>
     */
    public function tahunTersedia(): array
    {
        if ($this->cachedTahunTersedia === null) {
            /** @var StatistikPublikService $service */
            $service = app(StatistikPublikService::class);
            $this->cachedTahunTersedia = $service->tahunTersedia();
        }

        return $this->cachedTahunTersedia;
    }

    /**
     * Mengabaikan nilai parameter yang tidak sah (jatuh ke null lalu ke default)
     * agar tautan publik kedaluwarsa tidak memicu 422, redirect, maupun 500.
     */
    protected function prepareForValidation(): void
    {
        $tahunBerjalan = (int) now()->year;
        $tahunTerawal = $this->tahunTerawal($tahunBerjalan);

        $this->merge([
            'tahun' => $this->normalisasiIntegerDalamRentang(
                $this->query('tahun'),
                $tahunTerawal,
                $tahunBerjalan,
            ),
            'bulan' => $this->normalisasiIntegerDalamRentang(
                $this->query('bulan'),
                1,
                12,
            ),
        ]);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        $tahunBerjalan = (int) now()->year;
        $tahunTerawal = $this->tahunTerawal($tahunBerjalan);

        return [
            'tahun' => ['nullable', 'integer', 'between:'.$tahunTerawal.','.$tahunBerjalan],
            'bulan' => ['nullable', 'integer', 'between:1,12'],
        ];
    }

    /**
     * Nilai tahun efektif setelah fallback ke tahun berjalan.
     */
    public function tahunEfektif(): int
    {
        $tahun = $this->validated('tahun');

        return is_int($tahun) ? $tahun : (int) now()->year;
    }

    /**
     * Nilai bulan efektif (1–12) setelah fallback ke bulan berjalan.
     */
    public function bulanEfektif(): int
    {
        $bulan = $this->validated('bulan');

        return is_int($bulan) ? $bulan : (int) now()->month;
    }

    private function tahunTerawal(int $tahunBerjalan): int
    {
        $daftarTahun = $this->tahunTersedia();

        return $daftarTahun !== [] ? min($daftarTahun) : $tahunBerjalan;
    }

    private function normalisasiIntegerDalamRentang(mixed $nilai, int $min, int $max): ?int
    {
        if (is_int($nilai)) {
            $angka = $nilai;
        } elseif (is_string($nilai) && filter_var($nilai, FILTER_VALIDATE_INT) !== false) {
            $angka = (int) $nilai;
        } else {
            return null;
        }

        return ($angka >= $min && $angka <= $max) ? $angka : null;
    }
}
