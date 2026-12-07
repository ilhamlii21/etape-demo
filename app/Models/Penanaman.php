<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PolaPanen;
use App\Enums\StatusPenanaman;
use Carbon\Carbon;
use Database\Factories\PenanamanFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $lahan_id
 * @property string $jenis_id
 * @property string $nama_jenis
 * @property Carbon|string $tanggal_tanam
 * @property StatusPenanaman $status
 * @property int $populasi
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Lahan|null $lahan
 * @property-read JenisProduk|null $jenisProduk
 */
class Penanaman extends ItemProduksi
{
    /** @use HasFactory<PenanamanFactory> */
    use HasFactory;

    use HasUuids;

    protected $table = 'penanaman';

    protected $fillable = [
        'lahan_id',
        'jenis_id',
        'nama_jenis',
        'tanggal_tanam',
        'status',
        'populasi',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_tanam' => 'date',
            'status' => StatusPenanaman::class,
            'populasi' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Lahan, $this>
     */
    public function lahan(): BelongsTo
    {
        return $this->belongsTo(Lahan::class, 'lahan_id');
    }

    /**
     * @return BelongsTo<JenisProduk, $this>
     */
    public function jenisProduk(): BelongsTo
    {
        return $this->belongsTo(JenisProduk::class, 'jenis_id');
    }

    /**
     * Durasi panen dalam hari jika jenis produk adalah tanaman, selain itu null.
     */
    public function durasiPanenHari(): ?int
    {
        return $this->jenisProduk instanceof JenisTanaman
            ? $this->jenisProduk->durasi_panen_hari
            : null;
    }

    /**
     * Pola panen dari jenis produk (sekali_panen atau panen_berulang).
     */
    public function polaPanen(): ?PolaPanen
    {
        return $this->jenisProduk instanceof JenisTanaman
            ? $this->jenisProduk->pola_panen
            : null;
    }

    /**
     * Interval panen dalam hari untuk pola panen berulang.
     */
    public function intervalPanenHari(): ?int
    {
        return $this->jenisProduk instanceof JenisTanaman
            ? $this->jenisProduk->interval_panen_hari
            : null;
    }

    /**
     * Batas maksimal pengulangan siklus panen berulang.
     */
    public function jumlahInterval(): ?int
    {
        return $this->jenisProduk instanceof JenisTanaman
            ? $this->jenisProduk->jumlah_interval
            : null;
    }

    /**
     * Estimasi tanggal panen berikutnya.
     *
     * Untuk sekali panen: tanggal tanam + durasi panen.
     * Untuk panen berulang:
     * - Sebelum panen pertama: tanggal tanam + durasi panen.
     * - Pada/setelah panen pertama: tanggal panen interval berikutnya sesuai interval_panen_hari.
     */
    public function estimasiTanggalPanenBerikutnya(?Carbon $sekarang = null): ?Carbon
    {
        if (! $this->tanggal_tanam) {
            return null;
        }

        $durasiHari = $this->durasiPanenHari();
        if ($durasiHari === null || $durasiHari <= 0) {
            return null;
        }

        $sekarang = ($sekarang ?? Carbon::now())->copy()->startOfDay();
        $tglTanam = Carbon::parse($this->tanggal_tanam)->startOfDay();
        $panenPertama = $tglTanam->copy()->addDays($durasiHari);

        // Jika pola sekali panen atau belum mencapai panen pertama
        $polaPanen = $this->polaPanen();
        if ($polaPanen !== PolaPanen::PANEN_BERULANG || $sekarang->lessThanOrEqualTo($panenPertama)) {
            return $panenPertama;
        }

        $intervalHari = $this->intervalPanenHari();
        if (! $intervalHari || $intervalHari <= 0) {
            return $panenPertama;
        }

        $hariSetelahPanenPertama = (int) $panenPertama->diffInDays($sekarang, false);
        $sisaHariInterval = $hariSetelahPanenPertama % $intervalHari;

        // Hitung nomor pengulangan interval:
        // Saat sisaHariInterval === 0: pas panen interval ke-(siklus).
        // Jika sisaHariInterval > 0: sedang menuju panen interval ke-(siklus + 1).
        $nomorIntervalSelesai = intdiv($hariSetelahPanenPertama, $intervalHari);
        $targetInterval = $sisaHariInterval === 0 ? $nomorIntervalSelesai : $nomorIntervalSelesai + 1;

        $jumlahInterval = $this->jumlahInterval();
        if ($jumlahInterval !== null && $targetInterval > $jumlahInterval) {
            // Melewati batas maksimal pengulangan interval panen
            return null;
        }

        if ($sisaHariInterval === 0) {
            // Pas pada hari panen berulang
            return $sekarang->copy();
        }

        $hariMenujuPanenBerikutnya = $intervalHari - $sisaHariInterval;

        return $sekarang->copy()->addDays($hariMenujuPanenBerikutnya);
    }

    /**
     * @return HasMany<LaporanPanen, $this>
     */
    public function laporanPanen(): HasMany
    {
        return $this->hasMany(LaporanPanen::class, 'penanaman_id');
    }

    /**
     * @return HasMany<LaporanTanam, $this>
     */
    public function laporanTanam(): HasMany
    {
        return $this->hasMany(LaporanTanam::class, 'penanaman_id');
    }

    /**
     * Hitung progress tanam hingga panen (dalam persentase 0-100%).
     *
     * Untuk sekali panen:
     * progress = (hari_berjalan / durasi_panen_hari) * 100 (capped 100%).
     *
     * Untuk panen berulang:
     * - Sebelum panen pertama: (hari_berjalan / durasi_panen_hari) * 100.
     * - Setelah panen pertama: progres dalam siklus interval berjalan,
     *   hari siklus panen = 100%, hari-hari di antaranya proporsional (0-100%).
     */
    public function hitungProgress(?Carbon $sekarang = null): float
    {
        if (! $this->tanggal_tanam) {
            return 0.0;
        }

        $durasiHari = $this->durasiPanenHari() ?? 0;
        if ($durasiHari <= 0) {
            return 0.0;
        }

        $sekarang = ($sekarang ?? Carbon::now())->copy()->startOfDay();
        $tglTanam = Carbon::parse($this->tanggal_tanam)->startOfDay();
        $hariBerjalan = (int) $tglTanam->diffInDays($sekarang, false);

        if ($hariBerjalan <= 0) {
            return 0.0;
        }

        // Jika belum mencapai durasi panen pertama
        if ($hariBerjalan < $durasiHari) {
            $progress = ($hariBerjalan / $durasiHari) * 100;

            return min(100.0, max(0.0, round($progress, 2)));
        }

        // Pas hari panen pertama
        if ($hariBerjalan === $durasiHari) {
            return 100.0;
        }

        // Sudah melewati panen pertama
        $polaPanen = $this->polaPanen();
        if ($polaPanen !== PolaPanen::PANEN_BERULANG) {
            return 100.0;
        }

        $intervalHari = $this->intervalPanenHari() ?? 0;
        if ($intervalHari <= 0) {
            return 100.0;
        }

        $hariSetelahPanenPertama = $hariBerjalan - $durasiHari;
        $nomorIntervalSelesai = intdiv($hariSetelahPanenPertama, $intervalHari);
        $sisaHariInterval = $hariSetelahPanenPertama % $intervalHari;
        $targetInterval = $sisaHariInterval === 0 ? $nomorIntervalSelesai : $nomorIntervalSelesai + 1;

        $jumlahInterval = $this->jumlahInterval();
        if ($jumlahInterval !== null && $targetInterval > $jumlahInterval) {
            // Sudah melewati batas siklus panen berulang
            return 100.0;
        }

        $hariDalamSiklus = $hariSetelahPanenPertama % $intervalHari;

        if ($hariDalamSiklus === 0) {
            // Hari H panen siklus berikutnya
            return 100.0;
        }

        $progressSiklus = ($hariDalamSiklus / $intervalHari) * 100;

        return min(100.0, max(0.0, round($progressSiklus, 2)));
    }

    /**
     * Label representasi progress untuk UI (contoh: "75%").
     */
    public function labelProgress(?Carbon $sekarang = null): string
    {
        return round($this->hitungProgress($sekarang), 2).'%';
    }

    /**
     * Ambil durasi panen (dalam hari) secara otomatis dari jenis produk.
     */
    public function getDurasiPanenAttribute(): int
    {
        return $this->jenisProduk->durasi_panen_hari ?? 0;
    }
}
