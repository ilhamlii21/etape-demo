import { Head } from '@inertiajs/react';
import { MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import { KartuMetrikStatistik } from '@/components/statistik/kartu-metrik-statistik';
import {
    DAFTAR_BULAN_BAKU,
    PemilihPeriode,
} from '@/components/statistik/pemilih-periode';
import { PieChart } from '@/components/statistik/pie-chart';
import { TabelJenisProduk } from '@/components/statistik/tabel-jenis-produk';
import type { RingkasanStatistik, StatistikPageProps } from '@/types/statistik';

/**
 * Halaman Statistik Publik Kabupaten Banyumas (Issue #230 / #233 FE-1 & #234 FE-2).
 * Menampilkan ringkasan metrik civic agrikultur resmi serta diagram lingkaran
 * dan tabel interaktif 10 Jenis Produk Teratas berdasarkan hasil panen disetujui.
 */
export default function StatistikIndex({
    ringkasan,
    jenisProdukTeratas,
    filters,
    tahunTersedia,
}: StatistikPageProps) {
    const [sorotId, setSorotId] = useState<string | null>(null);

    const ringkasanAman: RingkasanStatistik = {
        luas_lahan_aktif_m2: ringkasan?.luas_lahan_aktif_m2 ?? 0,
        jumlah_petak_aktif: ringkasan?.jumlah_petak_aktif ?? 0,
        total_petani: ringkasan?.total_petani ?? 0,
        jumlah_kecamatan_petani: ringkasan?.jumlah_kecamatan_petani ?? 0,
    };

    const tahunTerpilih = filters?.tahun ?? new Date().getFullYear();
    const bulanTerpilih = filters?.bulan ?? new Date().getMonth() + 1;

    const namaBulan =
        DAFTAR_BULAN_BAKU.find((b) => b.no === bulanTerpilih)?.label ?? 'Jan';
    const subjudulPeriode = `Panen disetujui bulan ${namaBulan} ${tahunTerpilih} di seluruh Kabupaten Banyumas`;

    const pieItems = (jenisProdukTeratas?.items ?? []).map((it) => ({
        id: it.jenis_id,
        label: it.nama_jenis,
        nilai: it.total_kg,
    }));

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Head title="Statistik Pertanian Banyumas" />

            <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {/* Header Editorial Halaman Publik */}
                <header className="space-y-2">
                    <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                        Statistik
                    </h1>
                    <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                        Panen, lahan aktif, dan Petani Mitra di seluruh
                        Kabupaten Banyumas.
                    </p>
                </header>

                {/* Seksi Dua Kartu Metrik Utama */}
                <section
                    aria-label="Ringkasan Metrik Publik"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6"
                >
                    {/* Kartu 1: Luas Lahan Aktif */}
                    <KartuMetrikStatistik
                        testId="kartu-metrik-luas-lahan"
                        judul="Luas Lahan Aktif"
                        nilai={ringkasanAman.luas_lahan_aktif_m2.toLocaleString(
                            'id-ID',
                        )}
                        satuan="m²"
                        keterangan={`${ringkasanAman.jumlah_petak_aktif.toLocaleString('id-ID')} Petak`}
                        ikon={MapPin}
                    />

                    {/* Kartu 2: Total Petani Mitra */}
                    <KartuMetrikStatistik
                        testId="kartu-metrik-total-petani"
                        judul="Total Petani Mitra"
                        nilai={ringkasanAman.total_petani.toLocaleString(
                            'id-ID',
                        )}
                        satuan="Petani"
                        keterangan={`Tersebar di ${ringkasanAman.jumlah_kecamatan_petani.toLocaleString('id-ID')} Kecamatan`}
                        ikon={Users}
                    />
                </section>

                {/* Seksi Visualisasi 10 Jenis Produk Teratas (FE-2) */}
                <section
                    aria-labelledby="judul-jenis-teratas"
                    className="min-h-120 rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6"
                >
                    {/* Header Seksi: Judul, Subjudul, dan Pemilih Periode */}
                    <div className="flex flex-col gap-4 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2
                                id="judul-jenis-teratas"
                                className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
                            >
                                10 Jenis Produk Teratas
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                {subjudulPeriode}
                            </p>
                        </div>

                        <PemilihPeriode
                            tahun={tahunTerpilih}
                            bulan={bulanTerpilih}
                            tahunTersedia={tahunTersedia}
                        />
                    </div>

                    {/* Konten: Diagram Lingkaran di kiri, Tabel di kanan (bertumpuk di bawah lg) */}
                    <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                        <div className="flex flex-col items-center justify-center lg:col-span-5">
                            <PieChart
                                items={pieItems}
                                lainnyaNilai={
                                    jenisProdukTeratas?.lainnya_kg ?? 0
                                }
                                sorotId={sorotId}
                                onSorot={setSorotId}
                            />
                        </div>

                        <div className="overflow-x-auto lg:col-span-7">
                            <TabelJenisProduk
                                items={jenisProdukTeratas?.items ?? []}
                                totalKg={jenisProdukTeratas?.total_kg ?? 0}
                                lainnyaKg={jenisProdukTeratas?.lainnya_kg ?? 0}
                                sorotId={sorotId}
                                onSorot={setSorotId}
                            />
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
