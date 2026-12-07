<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\ChapterPasar;
use App\Models\JenisProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\Pesanan;
use App\Models\ProdukKatalog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

class GlobalSearchService
{
    /**
     * Menangani pencarian global lintas seluruh entitas sistem.
     *
     * @return array{query: string, suggested_query: ?string, total_matches: int, categories: array<int, array<string, mixed>>}
     */
    public function search(string $rawQuery, ?User $user): array
    {
        $q = trim($rawQuery);

        if (mb_strlen($q) < 2 || ! $user) {
            return [
                'query' => $q,
                'suggested_query' => null,
                'total_matches' => 0,
                'categories' => [],
            ];
        }

        // Deteksi Intent Scope Prefix (lahan, petani, jenis, katalog, chapter, kecamatan, pengajuan, admin)
        $scopedIntent = null;
        $isStrictScope = false;
        $activeQuery = $q;

        $intentMap = [
            'lahan' => 'lahan',
            'petani' => 'petani',
            'jenis' => 'jenis',
            'katalog' => 'katalog',
            'chapter' => 'chapter',
            'kecamatan' => 'kecamatan',
            'pelaporan' => 'pengajuan',
            'laporan' => 'pengajuan',
            'pengajuan' => 'pengajuan',
            'admin' => 'admin',
            'pesanan' => 'pesanan',
        ];

        foreach ($intentMap as $prefix => $targetIntent) {
            if (preg_match('/^'.preg_quote($prefix, '/').':\s*(.+)$/i', $q, $matches)) {
                $scopedIntent = $targetIntent;
                $isStrictScope = true;
                $activeQuery = trim($matches[1]);
                break;
            } elseif (preg_match('/^'.preg_quote($prefix, '/').'\s+(.+)$/i', $q, $matches)) {
                $scopedIntent = $targetIntent;
                $isStrictScope = false;
                $activeQuery = trim($matches[1]);
                break;
            }
        }

        $lowerQ = mb_strtolower($activeQuery);
        $tokens = array_values(array_unique(array_filter(
            explode(' ', $lowerQ),
            fn (string $t): bool => mb_strlen($t) >= 2
        )));

        if (empty($tokens)) {
            $tokens = [$lowerQ];
        }

        $role = $user->role;
        $isPetani = $role === 'petani';
        $isAdminChapter = $role === 'admin_chapter';
        $isSuperAdmin = $role === 'super_admin';
        $canWilayah = in_array($role, ['super_admin', 'admin_pusat', 'admin_chapter'], true);
        // Empat tingkat klasifikasi dan katalog produk hanya dibuka untuk
        // SuperAdmin & AdminPusat (`role:super_admin,admin_pusat` di routes/web.php).
        // Hasil pencarian pun dilarang menawarkan tautan ke halaman yang
        // penjaganya akan menolak peran tersebut.
        $canKelolaTaksonomi = $isSuperAdmin || $role === 'admin_pusat';
        $chapterId = $user->chapter_pasar_id;

        $categories = [];
        $totalMatches = 0;

        // 1. Pencarian Jenis Produk (halaman dijaga SuperAdmin & AdminPusat)
        if ($canKelolaTaksonomi && (! $isStrictScope || $scopedIntent === 'jenis')) {
            $jenisQuery = JenisProduk::with('kategoriProduk.subBidang')
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->where('nama_jenis', 'like', "%{$token}%")
                                ->orWhereHas('kategoriProduk', function (Builder $kat) use ($token): void {
                                    $kat->where('nama_kategori', 'like', "%{$token}%")
                                        ->orWhereHas('subBidang', function (Builder $sb) use ($token): void {
                                            $sb->where('nama_sub_bidang', 'like', "%{$token}%");
                                        });
                                });
                        });
                    }
                })
                ->take(6)
                ->get()
                ->map(function (JenisProduk $item) use ($lowerQ, $scopedIntent): array {
                    $namaJenis = $item->nama_jenis;
                    $kategoriNama = $item->kategori_produk->nama_kategori ?? 'Hasil Tani';
                    $subBidangNama = $item->kategori_produk->subBidang->nama_sub_bidang ?? 'Pertanian';
                    $durasi = $item->durasi_panen_hari;

                    $matchReason = null;
                    $score = $this->calculateTextScore($namaJenis, $lowerQ);

                    if ($score === 0) {
                        if (str_contains(mb_strtolower($kategoriNama), $lowerQ)) {
                            $score = 40;
                            $matchReason = $this->cleanPrefix('Kategori', $kategoriNama);
                        } elseif (str_contains(mb_strtolower($subBidangNama), $lowerQ)) {
                            $score = 30;
                            $matchReason = $this->cleanPrefix('Sub-Bidang', $subBidangNama);
                        }
                    }

                    if ($scopedIntent === 'jenis') {
                        $score += 50;
                    }

                    return [
                        'id' => "jenis-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaJenis,
                        'subtitle' => "{$subBidangNama} / {$kategoriNama} • Siklus ~{$durasi} hari",
                        'category' => 'Jenis Produk',
                        'url' => '/dashboard/jenis-produk?id='.$item->id,
                        'type' => 'jenis',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($jenisQuery)) {
                $categories[] = [
                    'name' => 'Jenis Produk',
                    'items' => $jenisQuery,
                    'max_score' => 0,
                ];
                $totalMatches += count($jenisQuery);
            }
        }

        // 2. Pencarian Lahan Pertanian (Disesuaikan hak akses role)
        if (! $isStrictScope || $scopedIntent === 'lahan') {
            $lahanBuilder = Lahan::with(['kecamatan.chapterPasar', 'user'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->where('nama_lahan', 'like', "%{$token}%")
                                ->orWhereHas('user', function (Builder $u) use ($token): void {
                                    $u->where('nama', 'like', "%{$token}%")
                                        ->orWhere('kelompok_tani', 'like', "%{$token}%");
                                })->orWhereHas('kecamatan', function (Builder $k) use ($token): void {
                                    $k->where('nama', 'like', "%{$token}%");
                                });
                        });
                    }
                });

            if ($isPetani) {
                $lahanBuilder->where('user_id', $user->id);
            } elseif ($isAdminChapter && $chapterId) {
                $lahanBuilder->whereHas('kecamatan', function (Builder $k) use ($chapterId): void {
                    $k->where('chapter_pasar_id', $chapterId);
                });
            }

            $lahanResults = $lahanBuilder->take(6)
                ->get()
                ->map(function (Lahan $item) use ($lowerQ, $scopedIntent): array {
                    $namaLahan = $item->nama_lahan ?: 'Lahan Pertanian';
                    $petaniNama = $item->user->nama ?? 'Petani';
                    $kelompokTani = $item->user?->kelompok_tani;
                    $poktan = $kelompokTani ? "Poktan {$kelompokTani}" : null;
                    $cleanKec = $this->cleanKecamatan($item->kecamatan->nama ?? 'Banyumas');
                    $luasFormatted = number_format($item->luas_lahan, 0, ',', '.');

                    $matchReason = null;
                    $score = $this->calculateTextScore($namaLahan, $lowerQ);

                    if ($score === 0) {
                        if (str_contains(mb_strtolower($petaniNama), $lowerQ)) {
                            $score = 50;
                            $matchReason = $this->cleanPrefix('Petani', $petaniNama);
                        } elseif ($poktan && str_contains(mb_strtolower($poktan), $lowerQ)) {
                            $score = 45;
                            $matchReason = $this->cleanPrefix('Poktan', $poktan);
                        } elseif (str_contains(mb_strtolower($cleanKec), $lowerQ)) {
                            $score = 40;
                            $matchReason = $cleanKec;
                        }
                    }

                    if ($scopedIntent === 'lahan') {
                        $score += 50;
                    }

                    return [
                        'id' => "lahan-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaLahan,
                        'subtitle' => "{$cleanKec} • {$petaniNama}".($poktan ? " ({$poktan})" : '')." • {$luasFormatted} m²",
                        'category' => 'Lahan',
                        'url' => '/dashboard/lahan?id='.$item->id,
                        'type' => 'lahan',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($lahanResults)) {
                $categories[] = [
                    'name' => 'Lahan',
                    'items' => $lahanResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($lahanResults);
            }
        }

        // 3. Pencarian Siklus Tanam (Penanaman & Produksi)
        if (! $isStrictScope || $scopedIntent === 'lahan' || $scopedIntent === 'jenis') {
            $siklusBuilder = Penanaman::with(['lahan.kecamatan', 'lahan.user', 'jenisProduk'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->where('nama_jenis', 'like', "%{$token}%")
                                ->orWhereHas('lahan', function (Builder $l) use ($token): void {
                                    $l->where('nama_lahan', 'like', "%{$token}%")
                                        ->orWhereHas('user', function (Builder $u) use ($token): void {
                                            $u->where('nama', 'like', "%{$token}%");
                                        });
                                });
                        });
                    }
                });

            if ($isPetani) {
                $siklusBuilder->whereHas('lahan', function (Builder $l) use ($user): void {
                    $l->where('user_id', $user->id);
                });
            } elseif ($isAdminChapter && $chapterId) {
                $siklusBuilder->whereHas('lahan.kecamatan', function (Builder $k) use ($chapterId): void {
                    $k->where('chapter_pasar_id', $chapterId);
                });
            }

            $siklusResults = $siklusBuilder->take(6)
                ->get()
                ->map(function (Penanaman $item) use ($lowerQ): array {
                    $namaJenis = $item->nama_jenis;
                    $lahanNama = $item->lahan->nama_lahan ?? 'Lahan';
                    $petaniNama = $item->lahan->user->nama ?? '';
                    $progressText = $item->labelProgress();
                    $populasiFmt = number_format($item->populasi, 0, ',', '.');

                    $matchReason = null;
                    $score = $this->calculateTextScore($namaJenis, $lowerQ);

                    if ($score === 0) {
                        if ($petaniNama !== '' && str_contains(mb_strtolower($petaniNama), $lowerQ)) {
                            $score = 50;
                            $matchReason = $this->cleanPrefix('Petani', $petaniNama);
                        } elseif (str_contains(mb_strtolower($lahanNama), $lowerQ)) {
                            $score = 40;
                            $matchReason = $this->cleanPrefix('Lahan', $lahanNama);
                        }
                    }

                    return [
                        'id' => "siklus-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaJenis,
                        'subtitle' => "Progress {$progressText} • {$lahanNama} • {$populasiFmt} bibit",
                        'category' => 'Siklus Tanam',
                        'url' => '/dashboard/siklus-tanam?id='.$item->id,
                        'type' => 'siklus',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($siklusResults)) {
                $categories[] = [
                    'name' => 'Siklus Tanam',
                    'items' => $siklusResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($siklusResults);
            }
        }

        // 4. Pencarian Katalog Produk Publik
        if ($canWilayah && (! $isStrictScope || $scopedIntent === 'katalog' || $scopedIntent === 'jenis')) {
            $katalogBuilder = ProdukKatalog::with(['jenisProduk', 'kecamatan'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->whereHas('jenisProduk', function (Builder $j) use ($token): void {
                                $j->where('nama_jenis', 'like', "%{$token}%");
                            })->orWhereHas('kecamatan', function (Builder $k) use ($token): void {
                                $k->where('nama', 'like', "%{$token}%");
                            });
                        });
                    }
                });

            if ($isAdminChapter && $chapterId) {
                $katalogBuilder->whereHas('kecamatan', function (Builder $k) use ($chapterId): void {
                    $k->where('chapter_pasar_id', $chapterId);
                });
            }

            $katalogResults = $katalogBuilder->take(6)
                ->get()
                ->map(function (ProdukKatalog $item) use ($lowerQ, $scopedIntent): array {
                    $namaJenis = $item->jenisProduk->nama_jenis ?? 'Produk Katalog';
                    $cleanKec = $this->cleanKecamatan($item->kecamatan->nama ?? 'Wilayah Banyumas');
                    $stokFmt = number_format($item->stok, 0, ',', '.');

                    $matchReason = null;
                    $score = $this->calculateTextScore($namaJenis, $lowerQ);

                    if ($score === 0 && str_contains(mb_strtolower($cleanKec), $lowerQ)) {
                        $score = 40;
                        $matchReason = $cleanKec;
                    }

                    if ($scopedIntent === 'katalog') {
                        $score += 50;
                    }

                    return [
                        'id' => "katalog-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaJenis,
                        'subtitle' => "{$stokFmt} kg • {$cleanKec}",
                        'category' => 'Katalog Produk',
                        'url' => '/dashboard/produk-katalog?id='.$item->id,
                        'type' => 'katalog',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($katalogResults)) {
                $categories[] = [
                    'name' => 'Katalog Produk',
                    'items' => $katalogResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($katalogResults);
            }
        }

        // 5. Pencarian Petani Mitra (Eksklusif SuperAdmin, AdminPusat, AdminChapter)
        if ($canWilayah && (! $isStrictScope || $scopedIntent === 'petani')) {
            $petaniBuilder = User::where('role', 'petani')
                ->with(['chapterPasar', 'lahan'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->where('nama', 'like', "%{$token}%")
                                ->orWhere('email', 'like', "%{$token}%")
                                ->orWhere('kelompok_tani', 'like', "%{$token}%")
                                ->orWhereHas('chapterPasar', function (Builder $cp) use ($token): void {
                                    $cp->where('nama', 'like', "%{$token}%");
                                });
                        });
                    }
                });

            if ($isAdminChapter && $chapterId) {
                $petaniBuilder->where('chapter_pasar_id', $chapterId);
            }

            $petaniResults = $petaniBuilder->take(6)
                ->get()
                ->map(function (User $item) use ($lowerQ, $scopedIntent): array {
                    $namaPetani = $item->nama;
                    $poktan = $item->kelompok_tani ? "Poktan {$item->kelompok_tani}" : null;
                    $chapterNama = $this->cleanChapter($item->chapterPasar->nama ?? 'Kabupaten Banyumas');
                    $lahanCount = $item->lahan->count();

                    $matchReason = null;
                    $score = $this->calculateTextScore($namaPetani, $lowerQ);

                    if ($score === 0) {
                        if ($poktan && str_contains(mb_strtolower($poktan), $lowerQ)) {
                            $score = 45;
                            $matchReason = $this->cleanPrefix('Poktan', $poktan);
                        } elseif (str_contains(mb_strtolower($chapterNama), $lowerQ)) {
                            $score = 40;
                            $matchReason = $chapterNama;
                        }
                    }

                    if ($scopedIntent === 'petani') {
                        $score += 50;
                    }

                    return [
                        'id' => "petani-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaPetani,
                        'subtitle' => "{$chapterNama}".($poktan ? " • {$poktan}" : '')." • {$lahanCount} petak lahan",
                        'category' => 'Petani Mitra',
                        'url' => '/dashboard/petani?id='.$item->id,
                        'type' => 'petani',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($petaniResults)) {
                $categories[] = [
                    'name' => 'Petani Mitra',
                    'items' => $petaniResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($petaniResults);
            }
        }

        // 6. Pencarian Chapter Pasar & Kecamatan (Eksklusif SuperAdmin, AdminPusat)
        if (($isSuperAdmin || $role === 'admin_pusat') && (! $isStrictScope || $scopedIntent === 'chapter' || $scopedIntent === 'kecamatan')) {
            $chapterResults = ChapterPasar::with('kecamatan')
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where('nama', 'like', "%{$token}%");
                    }
                })
                ->take(4)
                ->get()
                ->map(function (ChapterPasar $item) use ($lowerQ, $scopedIntent): array {
                    $namaChapter = $this->cleanChapter($item->nama);
                    $kecCount = $item->kecamatan->count();
                    $score = $this->calculateTextScore($namaChapter, $lowerQ);

                    if ($scopedIntent === 'chapter') {
                        $score += 50;
                    }

                    return [
                        'id' => "chapter-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaChapter,
                        'subtitle' => "Membawahi {$kecCount} kecamatan regional",
                        'category' => 'Chapter Pasar & Kecamatan',
                        'url' => '/dashboard/chapter-pasar?id='.$item->id,
                        'type' => 'chapter',
                        'relevance_score' => $score,
                    ];
                })
                ->toArray();

            $kecamatanResults = Kecamatan::with('chapterPasar')
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where('nama', 'like', "%{$token}%");
                    }
                })
                ->take(4)
                ->get()
                ->map(function (Kecamatan $item) use ($lowerQ, $scopedIntent): array {
                    $namaKecamatan = $this->cleanKecamatan($item->nama);
                    $chapterNama = $this->cleanChapter($item->chapterPasar->nama ?? 'Banyumas');
                    $score = $this->calculateTextScore($namaKecamatan, $lowerQ);

                    if ($scopedIntent === 'kecamatan') {
                        $score += 50;
                    }

                    return [
                        'id' => "kecamatan-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaKecamatan,
                        'subtitle' => "Bagian dari {$chapterNama}",
                        'category' => 'Chapter Pasar & Kecamatan',
                        'url' => '/dashboard/kecamatan?id='.$item->id,
                        'type' => 'kecamatan',
                        'relevance_score' => $score,
                    ];
                })
                ->toArray();

            $wilayahMerged = array_merge($chapterResults, $kecamatanResults);

            if (! empty($wilayahMerged)) {
                $categories[] = [
                    'name' => 'Chapter Pasar & Kecamatan',
                    'items' => $wilayahMerged,
                    'max_score' => 0,
                ];
                $totalMatches += count($wilayahMerged);
            }
        }

        // 7. Pencarian Pengajuan & Laporan (Petani hanya pengajuannya sendiri,
        // diarahkan ke seksi Ringkasan karena Pusat Pelaporan dijaga admin)
        if (! $isStrictScope || $scopedIntent === 'pengajuan') {
            $pengajuanBuilder = Pengajuan::with(['user', 'laporanPanen.penanaman', 'laporanTanam.penanaman', 'perubahanData'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->whereHas('user', function (Builder $u) use ($token): void {
                                $u->where('nama', 'like', "%{$token}%");
                            })->orWhereHas('laporanPanen.penanaman', function (Builder $lp) use ($token): void {
                                $lp->where('nama_jenis', 'like', "%{$token}%");
                            })->orWhereHas('laporanTanam.penanaman', function (Builder $lt) use ($token): void {
                                $lt->where('nama_jenis', 'like', "%{$token}%");
                            });
                        });
                    }
                });

            if ($isPetani) {
                $pengajuanBuilder->where('user_id', $user->id);
            } elseif ($isAdminChapter && $chapterId) {
                $pengajuanBuilder->where(function (Builder $q) use ($chapterId): void {
                    $q->whereHas('laporanPanen.penanaman.lahan.kecamatan', function (Builder $sub) use ($chapterId): void {
                        $sub->where('chapter_pasar_id', $chapterId);
                    })->orWhereHas('laporanTanam.penanaman.lahan.kecamatan', function (Builder $sub) use ($chapterId): void {
                        $sub->where('chapter_pasar_id', $chapterId);
                    })->orWhereHas('user', function (Builder $sub) use ($chapterId): void {
                        $sub->where('chapter_pasar_id', $chapterId);
                    });
                });
            }

            $pengajuanResults = $pengajuanBuilder->take(6)
                ->get()
                ->map(function (Pengajuan $item) use ($lowerQ, $scopedIntent, $isPetani): array {
                    $petaniNama = $item->user->nama ?? 'Petani';
                    $tipeLabel = $item->tipe_pengajuan->label();
                    $statusLabel = $item->status->label();
                    $jenisNama = $item->laporanPanen->penanaman->nama_jenis
                        ?? $item->laporanTanam->penanaman->nama_jenis
                        ?? '';
                    $timestamp = $item->created_at ? strtotime((string) $item->created_at) : false;
                    $tanggal = $timestamp !== false ? date('d M Y', $timestamp) : '-';

                    $matchReason = null;
                    $score = $this->calculateTextScore($petaniNama, $lowerQ);

                    if ($score === 0) {
                        if ($jenisNama !== '' && str_contains(mb_strtolower($jenisNama), $lowerQ)) {
                            $score = 50;
                            $matchReason = $this->cleanPrefix('Jenis', $jenisNama);
                        }
                    } else {
                        $score = 65;
                        $matchReason = $this->cleanPrefix('Petani', $petaniNama);
                    }

                    if ($scopedIntent === 'pengajuan') {
                        $score += 50;
                    }

                    return [
                        'id' => "pengajuan-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => "{$tipeLabel}: {$petaniNama}",
                        'subtitle' => "Status: {$statusLabel} • {$tanggal}".($jenisNama ? " • {$jenisNama}" : ''),
                        'category' => 'Pusat Pelaporan',
                        // Petani tidak punya rute GET ke Pusat Pelaporan; pengajuan
                        // miliknya dibuka dari seksi Ringkasan dengan `tab=pengajuan`.
                        'url' => $isPetani
                            ? '/dashboard?tab=pengajuan&id='.$item->id
                            : '/dashboard/pelaporan?id='.$item->id,
                        'type' => 'pengajuan',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($pengajuanResults)) {
                $categories[] = [
                    'name' => 'Pusat Pelaporan',
                    'items' => $pengajuanResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($pengajuanResults);
            }
        }

        // 8. Pencarian Akun Administrator (Eksklusif SuperAdmin)
        if ($isSuperAdmin && (! $isStrictScope || $scopedIntent === 'admin')) {
            $adminResults = User::whereIn('role', ['super_admin', 'admin_pusat', 'admin_chapter'])
                ->with('chapterPasar')
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $query->where(function (Builder $sub) use ($token): void {
                            $sub->where('nama', 'like', "%{$token}%")
                                ->orWhere('email', 'like', "%{$token}%");
                        });
                    }
                })
                ->take(4)
                ->get()
                ->map(function (User $item) use ($lowerQ, $scopedIntent): array {
                    $namaAdmin = $item->nama;
                    $roleLabel = match ($item->role) {
                        'super_admin' => 'Super Administrator',
                        'admin_pusat' => 'Admin Pusat Wilayah',
                        default => 'Admin Chapter '.($item->chapterPasar->nama ?? ''),
                    };
                    $score = $this->calculateTextScore($namaAdmin, $lowerQ);

                    if ($scopedIntent === 'admin') {
                        $score += 50;
                    }

                    return [
                        'id' => "admin-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $namaAdmin,
                        'subtitle' => "{$roleLabel} • {$item->email}",
                        'category' => 'Manajemen Admin',
                        'url' => '/dashboard/admin?id='.$item->id,
                        'type' => 'admin',
                        'relevance_score' => $score,
                    ];
                })
                ->toArray();

            if (! empty($adminResults)) {
                $categories[] = [
                    'name' => 'Manajemen Admin',
                    'items' => $adminResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($adminResults);
            }
        }

        // 9. Pencarian Pesanan Produk Katalog (Eksklusif SuperAdmin, AdminPusat, AdminChapter)
        if ($canWilayah && (! $isStrictScope || $scopedIntent === 'pesanan')) {
            $pesananBuilder = Pesanan::with(['pembuat', 'detailPesanan.produkKatalog.jenisProduk', 'detailPesanan.produkKatalog.kecamatan'])
                ->where(function (Builder $query) use ($tokens): void {
                    foreach ($tokens as $token) {
                        $cleanToken = ltrim($token, '#');
                        $query->where(function (Builder $sub) use ($token, $cleanToken): void {
                            if ($cleanToken !== '') {
                                $sub->where('id', 'like', "%{$cleanToken}%");
                            }
                            $sub->orWhereHas('pembuat', function (Builder $u) use ($token): void {
                                $u->where('nama', 'like', "%{$token}%");
                            })->orWhereHas('detailPesanan.produkKatalog.jenisProduk', function (Builder $jp) use ($token): void {
                                $jp->where('nama_jenis', 'like', "%{$token}%");
                            })->orWhereHas('detailPesanan.produkKatalog.kecamatan', function (Builder $k) use ($token): void {
                                $k->where('nama', 'like', "%{$token}%");
                            });
                        });
                    }
                });

            $pesananResults = $pesananBuilder->latest()
                ->take(4)
                ->get()
                ->map(function (Pesanan $item) use ($lowerQ, $scopedIntent): array {
                    $kodePendek = substr($item->id, 0, 8);
                    $title = "Pesanan #{$kodePendek}";
                    $cleanQ = ltrim($lowerQ, '#');

                    $pembuatNama = $item->pembuat->nama ?? 'Admin';
                    $detailCount = $item->detailPesanan->count();
                    $firstDetail = $item->detailPesanan->first();
                    $firstProdukNama = $firstDetail?->produkKatalog?->jenisProduk->nama_jenis ?? 'Produk';
                    $ringkasanProduk = $detailCount > 1
                        ? "{$firstProdukNama} +".($detailCount - 1).' lainnya'
                        : $firstProdukNama;

                    $totalHargaFmt = number_format((float) $item->total_harga, 0, ',', '.');
                    $subtitle = "Pembuat: {$pembuatNama} • {$ringkasanProduk} • Rp{$totalHargaFmt}";

                    $matchReason = null;
                    if ($cleanQ !== '' && str_contains(mb_strtolower($item->id), $cleanQ)) {
                        $score = str_starts_with(mb_strtolower($item->id), $cleanQ) ? 85 : 70;
                        if (! str_contains(mb_strtolower($title), $lowerQ)) {
                            $matchReason = "#{$kodePendek}";
                        }
                    } else {
                        $score = $this->calculateTextScore($title, $lowerQ);
                    }

                    if ($score === 0 && $pembuatNama !== '' && str_contains(mb_strtolower($pembuatNama), $lowerQ)) {
                        $score = 50;
                        $matchReason = $this->cleanPrefix('Pembuat', $pembuatNama);
                    }

                    if ($score === 0) {
                        foreach ($item->detailPesanan as $detail) {
                            $namaJenis = $detail->produkKatalog?->jenisProduk?->nama_jenis;
                            if ($namaJenis && str_contains(mb_strtolower($namaJenis), $lowerQ)) {
                                $score = 45;
                                $matchReason = $this->cleanPrefix('Produk', $namaJenis);
                                break;
                            }

                            $namaKec = $detail->produkKatalog?->kecamatan?->nama;
                            if ($namaKec && str_contains(mb_strtolower($namaKec), $lowerQ)) {
                                $score = 40;
                                $matchReason = $this->cleanKecamatan($namaKec);
                                break;
                            }
                        }
                    }

                    if ($score === 0) {
                        $score = 30;
                    }

                    if ($scopedIntent === 'pesanan') {
                        $score += 50;
                    }

                    return [
                        'id' => "pesanan-{$item->id}",
                        'raw_id' => $item->id,
                        'title' => $title,
                        'subtitle' => $subtitle,
                        'category' => 'Pesanan',
                        'url' => '/dashboard/pesanan?id='.$item->id,
                        'type' => 'pesanan',
                        'relevance_score' => $score,
                        'match_reason' => $matchReason,
                    ];
                })
                ->toArray();

            if (! empty($pesananResults)) {
                $categories[] = [
                    'name' => 'Pesanan',
                    'items' => $pesananResults,
                    'max_score' => 0,
                ];
                $totalMatches += count($pesananResults);
            }
        }

        // Urutkan item dalam tiap kategori berdasarkan skor relevansi tertinggi
        // Batasi maksimal 4 item per kategori untuk efisiensi transfer data (DESIGN.md Bab 11)
        foreach ($categories as &$cat) {
            usort($cat['items'], function (array $a, array $b): int {
                return $b['relevance_score'] <=> $a['relevance_score'];
            });
            $cat['items'] = array_slice($cat['items'], 0, 4);
            $cat['max_score'] = max(array_column($cat['items'], 'relevance_score'));
        }
        unset($cat);

        // Urutkan seluruh kategori secara dinamis berdasarkan skor relevansi tertinggi (DESIGN.md Bab 2 & 12)
        usort($categories, function (array $a, array $b): int {
            return $b['max_score'] <=> $a['max_score'];
        });

        $suggestedQuery = null;

        if ($totalMatches === 0) {
            $suggestedQuery = $this->findSuggestedQuery($q, $user);
        }

        return [
            'query' => $q,
            'suggested_query' => $suggestedQuery,
            'total_matches' => $totalMatches,
            'categories' => $categories,
        ];
    }

    /**
     * Bersihkan awalan berulang pada badge kecocokan relasi (misal "Lahan: Lahan Subur" -> "Lahan: Subur").
     */
    private function cleanPrefix(string $prefix, string $value): string
    {
        $clean = trim((string) preg_replace('/^(?:(?:'.preg_quote($prefix, '/').'|Kelompok\s+Tani)[:\s]+)+/i', '', trim($value)));

        return $prefix.': '.($clean !== '' ? $clean : $value);
    }

    /**
     * Cari saran kata kunci perbaikan jika hasil pencarian kosong (Anti-Typo Levenshtein multi-kata posisi bebas).
     */
    private function findSuggestedQuery(string $originalQuery, User $user): ?string
    {
        $trimmed = trim($originalQuery);

        if (mb_strlen($trimmed) < 3) {
            return null;
        }

        /** @var array<string, string> $dictionary */
        $dictionary = [];

        $addWord = function (string $word) use (&$dictionary): void {
            $cleaned = trim((string) preg_replace('/^(?:(?:Kecamatan|Kec\.?|Chapter|Lahan|Petani|Poktan|Kelompok\s+Tani)\s+)+/i', '', trim($word)));

            if (mb_strlen($cleaned) >= 2) {
                $dictionary[mb_strtolower($cleaned)] = $cleaned;
            }
        };

        // Kosa kata umum & intent
        $keywords = [
            'lahan', 'petani', 'jenis', 'katalog', 'chapter', 'kecamatan', 'pelaporan', 'laporan', 'pengajuan', 'admin', 'pesanan',
            'sawah', 'kebun', 'petak', 'tanah', 'bibit', 'pohon', 'stok', 'panen', 'tanam',
        ];

        foreach ($keywords as $kw) {
            $dictionary[$kw] = $kw;
        }

        // Kosa kata dari model master
        foreach (JenisProduk::pluck('nama_jenis') as $val) {
            $addWord($val);

            foreach (explode(' ', $val) as $part) {
                $addWord($part);
            }
        }

        foreach (Kecamatan::pluck('nama') as $val) {
            $addWord($val);

            foreach (explode(' ', $val) as $part) {
                $addWord($part);
            }
        }

        foreach (ChapterPasar::pluck('nama') as $val) {
            $addWord($val);

            foreach (explode(' ', $val) as $part) {
                $addWord($part);
            }
        }

        if ($user->role !== 'petani') {
            foreach (User::where('role', 'petani')->pluck('nama') as $val) {
                $addWord($val);

                foreach (explode(' ', $val) as $part) {
                    $addWord($part);
                }
            }
        }

        // Tokenisasi query asli dengan mempertahankan spasi dan pembatas
        /** @var array<int, string> $parts */
        $parts = (array) preg_split('/(\s+)/u', $originalQuery, -1, PREG_SPLIT_DELIM_CAPTURE);
        $hasCorrection = false;

        foreach ($parts as $idx => $part) {
            if (preg_match('/^\s+$/u', $part)) {
                continue;
            }

            if (! preg_match('/^([^\w\s]*)([\p{L}\p{N}_\-]+)([^\w\s]*)$/u', $part, $m)) {
                continue;
            }

            $prefixPunct = $m[1];
            $cleanWord = $m[2];
            $suffixPunct = $m[3];
            $lowerWord = mb_strtolower($cleanWord);

            // Jika kata sudah valid persis di dictionary, jangan ubah
            if (isset($dictionary[$lowerWord])) {
                continue;
            }

            if (mb_strlen($lowerWord) < 3) {
                continue;
            }

            $bestCandidate = null;
            $bestScore = 999;

            foreach ($dictionary as $lowerDict => $properDict) {
                if (abs(mb_strlen($lowerWord) - mb_strlen($lowerDict)) > 2) {
                    continue;
                }

                $dist = levenshtein($lowerWord, $lowerDict);

                if ($dist <= 2 && $dist < $bestScore) {
                    $bestScore = $dist;
                    $bestCandidate = $properDict;
                }
            }

            if ($bestCandidate !== null && $bestCandidate !== $cleanWord) {
                $parts[$idx] = $prefixPunct.$bestCandidate.$suffixPunct;
                $hasCorrection = true;
            }
        }

        return $hasCorrection ? implode('', $parts) : null;
    }

    /**
     * Bersihkan nama kecamatan agar tidak berulang (misal "Kecamatan Kecamatan Ajibarang" -> "Kecamatan Ajibarang").
     */
    private function cleanKecamatan(string $name): string
    {
        $clean = trim((string) preg_replace('/^(?:(?:Kecamatan|Kec\.?)\s+)+/i', '', trim($name)));

        return 'Kecamatan '.($clean !== '' ? $clean : $name);
    }

    /**
     * Bersihkan nama chapter agar tidak berulang (misal "Chapter Chapter Banyumas" -> "Chapter Banyumas").
     */
    private function cleanChapter(string $name): string
    {
        $clean = trim((string) preg_replace('/^(?:Chapter\s+)+/i', '', trim($name)));

        return 'Chapter '.($clean !== '' ? $clean : $name);
    }

    /**
     * Hitung skor relevansi teks terhadap query pencarian.
     */
    private function calculateTextScore(string $text, string $lowerQ): int
    {
        $lowerText = mb_strtolower($text);

        if ($lowerText === $lowerQ) {
            return 100;
        }

        if (str_starts_with($lowerText, $lowerQ)) {
            return 80;
        }

        if (str_contains($lowerText, $lowerQ)) {
            return 60;
        }

        return 0;
    }
}
