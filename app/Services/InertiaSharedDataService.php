<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\TipePengajuan;
use App\Models\BibitPohon;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\SubBidang;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class InertiaSharedDataService
{
    /**
     * Ambil notifikasi pengajuan untuk user yang login.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getNotifications(?User $user): array
    {
        if (! $user) {
            return [];
        }

        $query = Pengajuan::with([
            'user.chapterPasar',
            'laporanPanen.penanaman.lahan.kecamatan',
            'laporanTanam.penanaman.lahan.kecamatan',
            'laporanBibit.bibitPohon',
            'laporanBibit.lahan.kecamatan',
            'perubahanData',
        ])
            ->where('status', 'diajukan');

        if ($user->role === 'admin_chapter' && $user->chapter_pasar_id) {
            $chapterId = $user->chapter_pasar_id;
            $query->where(function ($q) use ($chapterId): void {
                $q->whereHas('laporanPanen.penanaman.lahan.kecamatan', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                })->orWhereHas('laporanTanam.penanaman.lahan.kecamatan', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                })->orWhereHas('user', function ($sub) use ($chapterId): void {
                    $sub->where('chapter_pasar_id', $chapterId);
                });
            });
        } elseif ($user->role === 'petani') {
            $query->where('user_id', $user->id);
        }

        $pengajuans = $query->latest()->take(10)->get();

        // Satu kueri batch untuk seluruh penanaman koreksi, menggantikan satu
        // kueri per baris di dalam loop pemetaan.
        $penanamanKoreksi = $this->penanamanKoreksi($pengajuans);

        return $pengajuans
            ->map(fn (Pengajuan $item): array => $this->formatNotifikasi($item, $penanamanKoreksi))
            ->all();
    }

    /**
     * Batch seluruh penanaman yang dirujuk pengajuan perubahan data.
     *
     * @param  Collection<int, Pengajuan>  $pengajuans
     * @return Collection<int, Penanaman>
     */
    private function penanamanKoreksi(Collection $pengajuans): Collection
    {
        $ids = $pengajuans
            ->map(fn (Pengajuan $item): ?string => $this->penanamanIdKoreksi($item))
            ->filter()
            ->unique()
            ->values()
            ->all();

        if ($ids === []) {
            return new Collection;
        }

        return Penanaman::with('lahan.kecamatan')->findMany($ids);
    }

    /**
     * Id penanaman yang dirujuk pengajuan perubahan data, bila ada.
     */
    private function penanamanIdKoreksi(Pengajuan $item): ?string
    {
        $perubahan = $item->perubahanData;

        if (! $perubahan) {
            return null;
        }

        $id = $perubahan->data_baru['penanaman_id'] ?? $perubahan->data_lama['penanaman_id'] ?? null;

        return is_string($id) ? $id : null;
    }

    /**
     * Nama jenis usulan pada pengajuan perubahan data, bila ada.
     */
    private function namaJenisBaru(Pengajuan $item): ?string
    {
        $perubahan = $item->perubahanData;

        if (! $perubahan) {
            return null;
        }

        $nama = $perubahan->data_baru['nama_jenis'] ?? null;

        return is_string($nama) ? $nama : null;
    }

    /**
     * @param  Collection<int, Penanaman>  $penanamanKoreksi
     * @return array<string, mixed>
     */
    private function formatNotifikasi(Pengajuan $item, Collection $penanamanKoreksi): array
    {
        $itemUser = $item->user;
        $userName = $itemUser && $itemUser->nama ? $itemUser->nama : 'Petani Mitra';
        $chapterName = $itemUser && $itemUser->chapterPasar ? $itemUser->chapterPasar->nama : null;
        $tipe = $item->tipe_pengajuan->value;

        $penanamanPerubahan = null;
        $penanamanId = $this->penanamanIdKoreksi($item);
        if ($penanamanId !== null) {
            $penanamanPerubahan = $penanamanKoreksi->firstWhere('id', $penanamanId);
        }

        $jenis = match ($item->tipe_pengajuan) {
            TipePengajuan::LAPORAN_PANEN => $item->laporanPanen?->penanaman ? $item->laporanPanen->penanaman->nama_jenis : 'Hasil Panen',
            TipePengajuan::LAPORAN_TANAM => $item->laporanTanam?->penanaman ? $item->laporanTanam->penanaman->nama_jenis : 'Tanaman Pangan',
            TipePengajuan::LAPORAN_BIBIT => $item->laporanBibit?->bibitPohon ? $item->laporanBibit->bibitPohon->nama_jenis : 'Bibit Pohon',
            TipePengajuan::PERUBAHAN_DATA => $this->namaJenisBaru($item)
                ?? ($penanamanPerubahan ? $penanamanPerubahan->nama_jenis : 'Koreksi Tanaman'),
        };

        // Jenis produk dikirim sebagai id juga, bukan hanya nama: tautan entitas
        // memakai `id` sebagai penunjuk otoritatif dan hanya jatuh ke pencarian
        // nama bila id-nya tidak ada (kamus bab 16).
        $jenisId = match ($item->tipe_pengajuan) {
            TipePengajuan::LAPORAN_PANEN => $item->laporanPanen?->penanaman?->jenis_id,
            TipePengajuan::LAPORAN_TANAM => $item->laporanTanam?->penanaman?->jenis_id,
            TipePengajuan::LAPORAN_BIBIT => $item->laporanBibit?->bibitPohon?->jenis_id,
            TipePengajuan::PERUBAHAN_DATA => $penanamanPerubahan?->jenis_id,
        };

        $detailInfo = match ($item->tipe_pengajuan) {
            TipePengajuan::LAPORAN_PANEN => $item->laporanPanen ? "Panen: {$item->laporanPanen->jumlah_panen} Kg" : null,
            TipePengajuan::LAPORAN_TANAM => $item->laporanTanam && $item->laporanTanam->tanggal_laporan
                ? 'Tanam: '.Carbon::parse($item->laporanTanam->tanggal_laporan)->translatedFormat('d M Y')
                : null,
            TipePengajuan::LAPORAN_BIBIT => $item->laporanBibit ? "Tinggi: {$item->laporanBibit->bibitPohon?->tinggi_bibit_cm} cm" : 'Laporan Bibit',
            TipePengajuan::PERUBAHAN_DATA => 'Koreksi Data Tanam',
        };

        $kecNama = match ($item->tipe_pengajuan) {
            TipePengajuan::LAPORAN_PANEN => $item->laporanPanen?->penanaman?->lahan?->kecamatan?->nama,
            TipePengajuan::LAPORAN_TANAM => $item->laporanTanam?->penanaman?->lahan?->kecamatan?->nama,
            TipePengajuan::LAPORAN_BIBIT => $item->laporanBibit?->lahan?->kecamatan?->nama,
            TipePengajuan::PERUBAHAN_DATA => $penanamanPerubahan?->lahan?->kecamatan?->nama,
        };

        if ($kecNama) {
            $cleanKec = preg_replace('/^(?:(?:Kecamatan|Kec\.?)\s+)+/i', '', trim($kecNama));
            $lokasi = "Kec. {$cleanKec}";
        } elseif ($chapterName) {
            $lokasi = "Chapter {$chapterName}";
        } else {
            $lokasi = 'Kab. Banyumas';
        }

        $title = match ($item->tipe_pengajuan) {
            TipePengajuan::PERUBAHAN_DATA => 'Pengajuan Perubahan',
            TipePengajuan::LAPORAN_TANAM => 'Laporan Tanam',
            TipePengajuan::LAPORAN_BIBIT => 'Laporan Bibit',
            default => 'Laporan Panen',
        };

        $deskripsi = match ($item->tipe_pengajuan) {
            TipePengajuan::PERUBAHAN_DATA => "{$userName} mengajukan penyesuaian data tanaman".($jenis ? " ({$jenis})" : ''),
            TipePengajuan::LAPORAN_TANAM => "{$userName} mengirimkan dokumentasi masa tanam".($jenis ? " ({$jenis})" : ''),
            TipePengajuan::LAPORAN_BIBIT => "{$userName} melaporkan perkembangan bibit pohon".($jenis ? " ({$jenis})" : ''),
            default => "{$userName} melaporkan realisasi panen".($jenis ? " ({$jenis})" : ''),
        };

        return [
            'id' => $item->id,
            'pengajuan_id' => $item->id,
            'title' => $title,
            'description' => $deskripsi,
            'petani_id' => $itemUser?->id,
            'petani_nama' => $userName,
            'lokasi' => $lokasi,
            'chapter_nama' => $chapterName,
            'chapter_pasar_id' => $itemUser?->chapter_pasar_id,
            'jenis_id' => $jenisId,
            'jenis_nama' => $jenis,
            'detail_info' => $detailInfo,
            'created_at_formatted' => $item->created_at ? $item->created_at->translatedFormat('d M Y, H:i').' WIB' : '-',
            'time_ago' => $item->created_at ? $item->created_at->diffForHumans() : 'Baru saja',
            'is_unread' => true,
            'type' => $tipe,
        ];
    }

    /**
     * Ambil data master untuk kebutuhan global drawer/filter.
     *
     * Cakupan dipersempit per peran agar setiap request Inertia tidak menarik
     * seluruh tabel wilayah, petani, dan taksonomi kabupaten.
     *
     * @return array<string, mixed>|null
     */
    public function getMasterData(?User $user): ?array
    {
        if (! $user) {
            return null;
        }

        $role = $user->role;
        $isPetani = $role === 'petani';
        $isAdminChapter = $role === 'admin_chapter';
        $isWilayahOnly = $isPetani || $isAdminChapter;
        $managesProduk = $role === 'super_admin' || $role === 'admin_pusat';
        $chapterId = $user->chapter_pasar_id;

        // Petani & admin chapter dibatasi ke chapter-nya sendiri; tanpa chapter
        // keduanya tidak berhak melihat wilayah mana pun.
        $scopedChapterId = $isWilayahOnly ? $chapterId : null;
        $tanpaWilayah = $isWilayahOnly && ! $chapterId;

        if ($tanpaWilayah) {
            $chapters = new Collection;
            $kecamatans = new Collection;
            $lahans = new Collection;
            $petanis = new Collection;
        } else {
            $chapters = ChapterPasar::query()
                ->when($isWilayahOnly, fn ($q) => $q->whereKey($scopedChapterId))
                ->with('kecamatan:id,chapter_pasar_id,nama')
                ->get(['id', 'nama']);

            $kecamatans = Kecamatan::query()
                ->when($isWilayahOnly, fn ($q) => $q->where('chapter_pasar_id', $scopedChapterId))
                ->get(['id', 'chapter_pasar_id', 'nama']);

            $lahans = Lahan::query()
                ->when($isPetani, fn ($q) => $q->where('user_id', $user->id))
                ->when(
                    $isAdminChapter,
                    fn ($q) => $q->whereHas('kecamatan', fn ($k) => $k->where('chapter_pasar_id', $scopedChapterId)),
                )
                ->with('user:id,nama,chapter_pasar_id')
                ->get();

            $petanis = User::query()
                ->where('role', 'petani')
                ->when($isPetani, fn ($q) => $q->whereKey($user->id))
                ->when($isAdminChapter, fn ($q) => $q->where('chapter_pasar_id', $scopedChapterId))
                ->get(['id', 'nama', 'email', 'chapter_pasar_id', 'kelompok_tani']);
        }

        $master = [
            'chapters' => $chapters,
            'kecamatans' => $kecamatans,
            'lahans' => $lahans,
            'jenisProduks' => JenisProduk::with('kategoriProduk:id,nama_kategori')->get(),
            'kategoriProduks' => KategoriProduk::with('subBidang:id,nama_sub_bidang')
                ->get(['id', 'sub_bidang_id', 'nama_kategori']),
            'petanis' => $petanis,
            // Bibit pohon hanya dikonsumsi drawer laporan milik petani. Peran lain
            // menerima array kosong agar payload master tidak ikut membengkak.
            'bibitPohons' => $isPetani
                ? BibitPohon::with('lahan.kecamatan')
                    ->whereHas('lahan', fn ($q) => $q->where('user_id', $user->id))
                    ->latest()
                    ->get()
                : [],
        ];

        // Kunci taksonomi tingkat 1-2 dan daftar admin sengaja tidak dikirim ke
        // peran yang tidak berhak, bukan dikirim sebagai array kosong.
        if ($managesProduk) {
            $master['bidangs'] = Bidang::with('subBidang')->get();
            $master['subBidangs'] = SubBidang::all();
        }

        if ($role === 'super_admin') {
            $master['admins'] = User::whereIn('role', ['admin_pusat', 'admin_chapter'])
                ->get(['id', 'nama', 'email', 'chapter_pasar_id']);
        }

        return $master;
    }
}
