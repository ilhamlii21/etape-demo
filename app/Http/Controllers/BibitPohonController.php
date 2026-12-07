<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\StatusPenanaman;
use App\Enums\TipeJenisProduk;
use App\Http\Requests\StoreBibitPohonRequest;
use App\Http\Requests\UpdateBibitPohonRequest;
use App\Models\BibitPohon;
use App\Models\JenisProduk;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BibitPohonController extends Controller
{
    /**
     * Halaman Utama Data Bibit Pohon (`/dashboard/bibit-pohon`).
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        if (! $user->can('viewAny', BibitPohon::class)) {
            abort(403);
        }

        $baseQuery = $this->buildBaseQuery($user);

        // Kueri statistik dari base query (sebelum filter tab & pencarian)
        $totalStokBibit = (int) (clone $baseQuery)->sum('stok_bibit');
        $bibitDisetujui = (int) (clone $baseQuery)->where('status', StatusPenanaman::DISETUJUI)->count();
        $diajukan = (int) (clone $baseQuery)->where('status', StatusPenanaman::DIAJUKAN)->count();
        $tinggiRataRata = (clone $baseQuery)->avg('tinggi_bibit_cm');

        // Kueri tabel dengan filter & sorting
        $query = clone $baseQuery;

        $tab = $request->query('tab');
        if (is_string($tab) && in_array(strtolower($tab), ['disetujui', 'diajukan', 'ditolak'], true)) {
            $query->where('status', strtolower($tab));
        }

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            $term = trim($search);
            $query->where(function (Builder $q) use ($term): void {
                $q->where('nama_jenis', 'like', "%{$term}%")
                    ->orWhereHas('lahan', fn (Builder $l): Builder => $l->where('nama_lahan', 'like', "%{$term}%")
                        ->orWhereHas('user', fn (Builder $u): Builder => $u->where('nama', 'like', "%{$term}%")));
            });
        }

        $sort = $request->query('sort', 'nama_asc');
        match ($sort) {
            'tinggi_desc' => $query->orderBy('tinggi_bibit_cm', 'desc'),
            'umur_desc' => $query->orderBy('umur_bulan', 'desc'),
            'stok_desc' => $query->orderBy('stok_bibit', 'desc'),
            'stok_asc' => $query->orderBy('stok_bibit', 'asc'),
            default => $query->orderBy('nama_jenis', 'asc'),
        };

        $query->with([
            'lahan.user',
            'lahan.kecamatan.chapterPasar',
            'jenisProduk.kategoriProduk',
            'laporanBibit' => fn ($q) => $q->latest()->with('pengajuan'),
        ]);

        $perPage = (int) $request->query('per_page', 12);
        if ($perPage < 1 || $perPage > 100) {
            $perPage = 12;
        }

        $bibitPohons = $query->paginate($perPage)->withQueryString();

        // Master data untuk form drawer admin
        $lahans = match ($user->role) {
            'petani' => [],
            'admin_chapter' => Lahan::whereHas('kecamatan', fn ($q) => $q->where('chapter_pasar_id', $user->chapter_pasar_id))
                ->with(['user', 'kecamatan'])
                ->get(),
            default => Lahan::with(['user', 'kecamatan'])->get(),
        };

        $jenisProduks = JenisProduk::with('kategoriProduk')
            ->where('type', TipeJenisProduk::BIBIT_POHON->value)
            ->get();

        return Inertia::render('dashboard/BibitPohonPage', [
            'bibitPohons' => $bibitPohons,
            'lahans' => $lahans,
            'jenisProduks' => $jenisProduks,
            'stats' => [
                'total_stok_bibit' => $totalStokBibit,
                'bibit_disetujui' => $bibitDisetujui,
                'diajukan' => $diajukan,
                'tinggi_rata_rata_cm' => $tinggiRataRata !== null ? round((float) $tinggiRataRata, 1) : 0.0,
            ],
            'filters' => [
                'tab' => is_string($tab) ? $tab : null,
                'search' => is_string($search) ? $search : null,
                'sort' => is_string($sort) ? $sort : null,
            ],
        ]);
    }

    /**
     * Ekspor CSV Data Bibit Pohon (`/dashboard/bibit-pohon/export`).
     */
    public function export(Request $request): StreamedResponse
    {
        /** @var User $user */
        $user = $request->user();

        // Ekspor CSV khusus untuk admin (Petani dilarang)
        if (! in_array($user->role, ['super_admin', 'admin_pusat', 'admin_chapter'], true)) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengekspor data bibit pohon.');
        }

        $query = $this->buildBaseQuery($user);

        $tab = $request->query('tab');
        if (is_string($tab) && in_array(strtolower($tab), ['disetujui', 'diajukan', 'ditolak'], true)) {
            $query->where('status', strtolower($tab));
        }

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            $term = trim($search);
            $query->where(function (Builder $q) use ($term): void {
                $q->where('nama_jenis', 'like', "%{$term}%")
                    ->orWhereHas('lahan', fn (Builder $l): Builder => $l->where('nama_lahan', 'like', "%{$term}%")
                        ->orWhereHas('user', fn (Builder $u): Builder => $u->where('nama', 'like', "%{$term}%")));
            });
        }

        $sort = $request->query('sort', 'nama_asc');
        match ($sort) {
            'tinggi_desc' => $query->orderBy('tinggi_bibit_cm', 'desc'),
            'umur_desc' => $query->orderBy('umur_bulan', 'desc'),
            'stok_desc' => $query->orderBy('stok_bibit', 'desc'),
            'stok_asc' => $query->orderBy('stok_bibit', 'asc'),
            default => $query->orderBy('nama_jenis', 'asc'),
        };

        $query->with(['lahan.user', 'lahan.kecamatan.chapterPasar', 'jenisProduk.kategoriProduk']);

        $filename = 'data-bibit-pohon-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($query): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM
            fwrite($handle, "\xEF\xBB\xBF");

            $headers = [
                'ID',
                'Nama Bibit Pohon',
                'Jenis Produk',
                'Petani Mitra',
                'Lahan',
                'Kecamatan',
                'Chapter Pasar',
                'Status',
                'Tinggi (cm)',
                'Umur (Bulan)',
                'Stok (Batang)',
                'Tanggal Dibuat',
            ];
            fputcsv($handle, $headers);

            $sanitize = static function (?string $val): string {
                if ($val === null || $val === '') {
                    return '-';
                }
                if (in_array($val[0], ['=', '+', '-', '@'], true)) {
                    return "'".$val;
                }

                return $val;
            };

            $query->chunk(200, function ($items) use ($handle, $sanitize): void {
                foreach ($items as $item) {
                    /** @var BibitPohon $item */
                    fputcsv($handle, [
                        $item->id,
                        $sanitize($item->nama_jenis),
                        $sanitize($item->jenisProduk->nama_jenis ?? '-'),
                        $sanitize($item->lahan->user->nama ?? '-'),
                        $sanitize($item->lahan->nama_lahan ?? '-'),
                        $sanitize($item->lahan->kecamatan->nama ?? '-'),
                        $sanitize($item->lahan->kecamatan->chapterPasar->nama ?? '-'),
                        $sanitize($item->status->label()),
                        (string) ($item->tinggi_bibit_cm ?? 0),
                        (string) ($item->umur_bulan ?? 0),
                        (string) ($item->stok_bibit ?? 0),
                        $item->created_at ? $item->created_at->format('Y-m-d H:i') : '-',
                    ]);
                }
            });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function store(StoreBibitPohonRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $status = ($user && in_array($user->role, ['super_admin', 'admin_pusat', 'admin_chapter'], true))
            ? StatusPenanaman::DISETUJUI
            : StatusPenanaman::DIAJUKAN;

        BibitPohon::create([
            ...$validated,
            'status' => $status,
        ]);

        return redirect()->back()->with('success', 'Bibit pohon berhasil ditambahkan.');
    }

    public function update(UpdateBibitPohonRequest $request, BibitPohon $bibitPohon): RedirectResponse
    {
        $bibitPohon->update($request->validated());

        return redirect()->back()->with('success', 'Data bibit pohon berhasil diperbarui.');
    }

    public function destroy(Request $request, BibitPohon $bibitPohon): RedirectResponse
    {
        if (! $request->user()?->can('delete', $bibitPohon)) {
            abort(403, 'Anda tidak memiliki hak akses untuk menghapus bibit pohon ini.');
        }

        $bibitPohon->delete();

        return redirect()->back()->with('success', 'Bibit pohon berhasil dihapus.');
    }

    /**
     * @return Builder<BibitPohon>
     */
    private function buildBaseQuery(User $user): Builder
    {
        $query = BibitPohon::query();

        switch ($user->role) {
            case 'petani':
                $query->whereHas('lahan', fn (Builder $q): Builder => $q->where('user_id', $user->id));
                break;

            case 'admin_chapter':
                $query->whereHas(
                    'lahan.kecamatan',
                    fn (Builder $q): Builder => $q->where('chapter_pasar_id', $user->chapter_pasar_id)
                );
                break;

            case 'super_admin':
            case 'admin_pusat':
                break;

            default:
                abort(403);
        }

        return $query;
    }
}
