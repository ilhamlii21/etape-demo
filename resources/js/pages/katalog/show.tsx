import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowLeft,
    Calendar,
    Check,
    ExternalLink,
    Layers,
    MapPin,
    Package,
    Share2,
    ShieldCheck,
    Sprout,
    Store,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
    BarisProduk,
    GambarProduk,
    KartuProduk,
    PilStatusStok,
} from '@/components/katalog/produk-card';
import { Button } from '@/components/ui/button';
import { LABEL_METODE_PERBANYAKAN } from '@/constants/statuses';
import {
    TEKS_TANPA_PENANAMAN_AKTIF,
    formatHitungMundurPanen,
    formatTanggalPanenTerdekat,
    satuanStokProduk,
} from '@/lib/katalog';
import { cleanKecamatan, cn, formatStok } from '@/lib/utils';
import type { PanenTerdekat, ProdukKatalog } from '@/types/dashboard';

interface KatalogShowProps {
    produk: ProdukKatalog;
    panenTerdekat?: PanenTerdekat | null;
    produkDaerahLain?: ProdukKatalog[];
    terkait?: ProdukKatalog[];
}

/** Kartu metrik ringkas: nilai besar, keterangan kecil sebagai subjudul. */
function KartuMetrik({
    label,
    nilai,
    subjudul,
    teksKosong = false,
    ikon: Ikon,
}: {
    label: string;
    nilai: string;
    subjudul?: string | null;
    teksKosong?: boolean;
    ikon: LucideIcon;
}) {
    return (
        <div className="flex flex-col gap-2 rounded-xl border border-border/70 bg-card p-3.5 shadow-botanical-sm">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
                <span className="text-xs font-medium">{label}</span>
                <Ikon className="size-4 shrink-0" aria-hidden="true" />
            </div>
            <div>
                <p
                    className={cn(
                        teksKosong
                            ? 'text-xs leading-snug font-medium text-muted-foreground'
                            : 'text-lg font-semibold text-foreground tabular-nums',
                    )}
                >
                    {nilai}
                </p>
                {subjudul && (
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                        {subjudul}
                    </p>
                )}
            </div>
        </div>
    );
}

/** Satu baris rincian: label tetap, nilai rata kanan dengan angka tabular. */
function BarisRincian({ label, nilai }: { label: string; nilai: string }) {
    return (
        <div className="flex items-start justify-between gap-4 py-2">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="text-right font-semibold text-foreground tabular-nums">
                {nilai}
            </dd>
        </div>
    );
}

/** Rangkaian taksonomi Bidang › Sub Bidang › Kategori Produk. */
function TaksonomiProduk({ produk }: { produk: ProdukKatalog }) {
    const kategori = produk.jenis_produk?.kategori_produk;
    const subBidang = kategori?.sub_bidang;
    const bidang = subBidang?.bidang;

    const bagian = [
        bidang?.nama_bidang,
        subBidang?.nama_sub_bidang,
        kategori?.nama_kategori,
    ].filter(Boolean);

    if (bagian.length === 0) {
        return null;
    }

    return (
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="size-3.5 shrink-0" aria-hidden="true" />
            {bagian.map((nama, i) => (
                <span key={nama} className="flex items-center gap-1.5">
                    {i > 0 && (
                        <span aria-hidden="true" className="opacity-60">
                            ›
                        </span>
                    )}
                    <span>{nama}</span>
                </span>
            ))}
        </p>
    );
}

export default function KatalogShow({
    produk,
    panenTerdekat = null,
    produkDaerahLain = [],
    terkait = [],
}: KatalogShowProps) {
    const [tersalin, setTersalin] = useState(false);

    const namaJenis = produk.jenis_produk?.nama_jenis || 'Jenis Produk';
    const kategori = produk.jenis_produk?.kategori_produk;
    const subBidang = kategori?.sub_bidang;
    const bidang = subBidang?.bidang;
    const isBibitPohon = produk.jenis_produk?.type === 'bibit_pohon';
    const metode = produk.jenis_produk?.metode_perbanyakan ?? null;
    const satuan = satuanStokProduk(produk);
    const kecamatan = produk.kecamatan;

    const bagikan = async () => {
        const tautan = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({ title: namaJenis, url: tautan });

                return;
            } catch {
                // Pengunjung membatalkan lembar berbagi; tidak perlu apa-apa.
                return;
            }
        }

        if (navigator.clipboard) {
            await navigator.clipboard.writeText(tautan);
            setTersalin(true);
            setTimeout(() => setTersalin(false), 2000);
        }
    };

    return (
        <>
            <Head title={`${namaJenis} - Katalog Produk Pertanian Banyumas`}>
                <meta
                    name="description"
                    content={`Ketersediaan ${namaJenis} pada katalog produk pertanian Kabupaten Banyumas.`}
                />
                <meta property="og:title" content={namaJenis} />
                <meta
                    property="og:description"
                    content={`Ketersediaan ${namaJenis} pada katalog produk pertanian Kabupaten Banyumas.`}
                />
            </Head>

            <main className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 pb-16 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground"
                    >
                        <Link href="/" className="hover:text-foreground">
                            Beranda
                        </Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/katalog" className="hover:text-foreground">
                            Katalog
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="truncate font-semibold text-foreground">
                            {namaJenis}
                        </span>
                    </nav>

                    <div className="flex items-center gap-2">
                        <Button
                            asChild
                            variant="secondary"
                            size="sm"
                            className="touch-target gap-2"
                        >
                            <Link href="/katalog">
                                <ArrowLeft className="size-3.5" />
                                Kembali ke Katalog
                            </Link>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={bagikan}
                            className="touch-target gap-2"
                        >
                            {tersalin ? (
                                <>
                                    <Check className="size-3.5 text-primary" />
                                    Tersalin
                                </>
                            ) : (
                                <>
                                    <Share2 className="size-3.5" />
                                    Bagikan
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-botanical-sm">
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                        <div className="relative min-h-64 lg:col-span-5">
                            <div className="absolute inset-0">
                                <GambarProduk
                                    fotoUrl={
                                        produk.foto_url ||
                                        produk.jenis_produk?.foto_url
                                    }
                                    nama={namaJenis}
                                />
                            </div>

                            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                                <PilStatusStok stok={produk.stok} />

                                {kategori?.nama_kategori && (
                                    <span className="rounded-full border border-overlay-border bg-overlay px-2.5 py-1 text-[11px] font-semibold text-overlay-foreground backdrop-blur-xs">
                                        {kategori.nama_kategori}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 p-5 lg:col-span-7">
                            <div className="flex flex-col gap-2">
                                <TaksonomiProduk produk={produk} />

                                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                    {namaJenis}
                                </h1>

                                {kecamatan?.nama && (
                                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <MapPin
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            {cleanKecamatan(kecamatan.nama)}
                                        </span>
                                        {kecamatan.chapter_pasar?.nama && (
                                            <span className="flex items-center gap-1">
                                                <Store
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {kecamatan.chapter_pasar.nama}
                                            </span>
                                        )}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <KartuMetrik
                                    label="Stok"
                                    nilai={formatStok(produk.stok, satuan)}
                                    subjudul={
                                        kecamatan?.nama
                                            ? `Kec. ${cleanKecamatan(kecamatan.nama)}`
                                            : 'Ketersediaan chapter pasar'
                                    }
                                    ikon={Package}
                                />

                                {isBibitPohon ? (
                                    <KartuMetrik
                                        label="Metode Perbanyakan"
                                        nilai={
                                            metode
                                                ? LABEL_METODE_PERBANYAKAN[
                                                      metode
                                                  ]
                                                : '-'
                                        }
                                        subjudul="Jenis Bibit Pohon"
                                        ikon={Sprout}
                                    />
                                ) : panenTerdekat ? (
                                    <KartuMetrik
                                        label="Panen Terdekat"
                                        nilai={formatTanggalPanenTerdekat(
                                            panenTerdekat.tanggal,
                                        )}
                                        subjudul={formatHitungMundurPanen(
                                            panenTerdekat.sisa_hari,
                                        )}
                                        ikon={Calendar}
                                    />
                                ) : (
                                    <KartuMetrik
                                        label="Panen Terdekat"
                                        nilai={TEKS_TANPA_PENANAMAN_AKTIF}
                                        teksKosong
                                        ikon={Calendar}
                                    />
                                )}
                            </div>

                            <div className="mt-auto flex flex-col gap-3 pt-1">
                                <Button
                                    asChild
                                    variant="outline"
                                    className="touch-target w-full gap-2"
                                >
                                    <a
                                        href="/sigaokmas"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <TrendingUp className="size-4" />
                                        Cek Harga Pasar di SIGAOKMAS
                                        <ExternalLink className="size-3.5 opacity-70" />
                                    </a>
                                </Button>

                                <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/30 p-3 text-[11px] leading-relaxed text-muted-foreground">
                                    <ShieldCheck
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    Data resmi Dinas Pertanian &amp; Ketahanan
                                    Pangan Kabupaten Banyumas. Katalog bersifat
                                    informatif tanpa transaksi jual-beli.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <section className="rounded-xl border border-border/70 bg-card p-4 shadow-botanical-sm">
                    <h2 className="mb-2 text-sm font-semibold text-foreground">
                        Rincian Jenis Produk
                    </h2>

                    <dl className="divide-y divide-border/60 text-xs sm:grid sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                        <BarisRincian label="Jenis Produk" nilai={namaJenis} />
                        <BarisRincian
                            label="Kategori Produk"
                            nilai={kategori?.nama_kategori || '-'}
                        />
                        <BarisRincian
                            label="Sub Bidang"
                            nilai={subBidang?.nama_sub_bidang || '-'}
                        />
                        <BarisRincian
                            label="Bidang"
                            nilai={bidang?.nama_bidang || '-'}
                        />
                        <BarisRincian
                            label="Kecamatan"
                            nilai={
                                kecamatan?.nama
                                    ? cleanKecamatan(kecamatan.nama)
                                    : '-'
                            }
                        />
                        <BarisRincian
                            label="Chapter Pasar"
                            nilai={kecamatan?.chapter_pasar?.nama || '-'}
                        />
                        <BarisRincian
                            label="Stok"
                            nilai={formatStok(produk.stok, satuan)}
                        />
                        {isBibitPohon ? (
                            <BarisRincian
                                label="Metode Perbanyakan"
                                nilai={
                                    metode
                                        ? LABEL_METODE_PERBANYAKAN[metode]
                                        : '-'
                                }
                            />
                        ) : (
                            <BarisRincian
                                label="Panen Terdekat"
                                nilai={
                                    panenTerdekat
                                        ? formatTanggalPanenTerdekat(
                                              panenTerdekat.tanggal,
                                          )
                                        : TEKS_TANPA_PENANAMAN_AKTIF
                                }
                            />
                        )}
                    </dl>
                </section>

                {produkDaerahLain.length > 0 && (
                    <section
                        aria-labelledby="heading-produk-daerah-lain"
                        className="flex flex-col gap-3 border-t border-border/60 pt-5"
                    >
                        <div>
                            <h2
                                id="heading-produk-daerah-lain"
                                className="text-sm font-bold text-foreground"
                            >
                                Produk Sama dari Daerah Lain
                            </h2>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {namaJenis} di Kecamatan dan Chapter Pasar lain
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {produkDaerahLain.map((item) => (
                                <KartuProduk key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}

                {terkait.length > 0 && (
                    <section className="flex flex-col gap-3 border-t border-border/60 pt-5">
                        <div>
                            <h2 className="text-sm font-bold text-foreground">
                                Jenis Produk Lain
                            </h2>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Kategori Produk{' '}
                                {kategori?.nama_kategori || 'yang sama'}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
                            {terkait.map((item) => (
                                <BarisProduk key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </>
    );
}
