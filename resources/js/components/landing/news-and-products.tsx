import { Link } from '@inertiajs/react';
import { ArrowRight, Calendar, MapPin, User } from 'lucide-react';
import { GambarProduk } from '@/components/katalog/produk-card';
import { Badge } from '@/components/ui/badge';
import { getGambarProduk, statusStokProduk } from '@/lib/katalog';
import { formatKecamatan } from '@/lib/utils';
import type { ProdukKatalog } from '@/types/dashboard';

const trendingNews = [
    {
        title: 'Harga Jagung Hibrida Tembus Rekor di Pasar Ajibarang',
        category: 'Panen',
        date: '22 Okt 2024',
        image: '/images/landing/news-jagung.webp',
    },
    {
        title: 'Subsidi Pupuk Cair Segera Cair untuk Poktan Terdaftar',
        category: 'Kebijakan',
        date: '20 Okt 2024',
        image: '/images/landing/news-pupuk.webp',
    },
    {
        title: 'Antisipasi La Nina: Panduan Menjaga Kelembapan Tanah',
        category: 'Cuaca',
        date: '18 Okt 2024',
        image: '/images/landing/news-lanina.webp',
    },
];

interface DisplayProduct {
    id: string;
    name: string;
    category: string;
    description: string;
    kecamatan: string;
    image: string | null;
    href: string;
}

const fallbackProducts: DisplayProduct[] = [
    {
        id: 'fallback-beras',
        name: 'Beras Premium Banyumas',
        category: 'Tersedia',
        description:
            'Beras pulen kualitas ekspor hasil panen sawah irigasi teknis.',
        kecamatan: 'Kec. Rawalo',
        image: '/images/landing/product-beras.webp',
        href: '/katalog',
    },
    {
        id: 'fallback-cabai',
        name: 'Cabai Merah Keriting',
        category: 'Tersedia',
        description:
            'Cabai segar tingkat kepedasan tinggi dari petani Sumbang.',
        kecamatan: 'Kec. Sumbang',
        image: '/images/landing/product-cabai.webp',
        href: '/katalog',
    },
    {
        id: 'fallback-gula',
        name: 'Gula Aren Organik',
        category: 'Tersedia',
        description: 'Gula nira kelapa murni tanpa campuran bahan kimia.',
        kecamatan: 'Kec. Cilongok',
        image: '/images/landing/product-gula.webp',
        href: '/katalog',
    },
    {
        id: 'fallback-selada',
        name: 'Selada Hidroponik',
        category: 'Tersedia',
        description: 'Sayuran hijau segar bebas pestisida sistem green house.',
        kecamatan: 'Kec. Baturraden',
        image: '/images/landing/product-selada.webp',
        href: '/katalog',
    },
];

interface NewsAndProductsProps {
    produkUnggulan?: ProdukKatalog[];
}

export function NewsAndProducts({ produkUnggulan = [] }: NewsAndProductsProps) {
    const displayProducts: DisplayProduct[] =
        produkUnggulan.length > 0
            ? produkUnggulan.map((item) => {
                  const namaJenis =
                      item.jenis_produk?.nama_jenis || 'Jenis Produk';
                  const kategori =
                      item.jenis_produk?.kategori_produk?.nama_kategori;
                  const asalKecamatan = item.kecamatan?.nama
                      ? formatKecamatan(item.kecamatan.nama)
                      : 'Kecamatan Banyumas';
                  const gambar =
                      item.foto_url ||
                      item.jenis_produk?.foto_url ||
                      getGambarProduk(namaJenis);

                  return {
                      id: item.id,
                      name: namaJenis,
                      category: statusStokProduk(item.stok),
                      description: kategori
                          ? `Kategori ${kategori}`
                          : 'Hasil panen segar petani mitra Banyumas',
                      kecamatan: asalKecamatan,
                      image: gambar,
                      href: `/katalog/${item.id}`,
                  };
              })
            : fallbackProducts;

    return (
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-4 sm:px-6 lg:px-8">
            {/* BERITA TERBARU SECTION */}
            <section id="berita" className="space-y-4">
                <h2 className="text-base font-bold tracking-tight text-foreground">
                    Warta & Berita Pertanian
                </h2>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Main Featured Article (Left - 8 Cols) */}
                    <div className="group relative h-80 overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm lg:col-span-8">
                        <img
                            src="/images/landing/drone-news.webp"
                            alt="Drone Pemetaan Lahan"
                            className="h-full w-full object-cover transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                        <div className="absolute right-0 bottom-0 left-0 space-y-2 p-5 text-white sm:p-6">
                            <Badge
                                variant="default"
                                className="border-transparent bg-primary text-primary-foreground"
                            >
                                Teknologi
                            </Badge>
                            <h3 className="text-lg leading-snug font-bold sm:text-xl">
                                Penerapan Drone Pintar untuk Pemetaan Lahan
                                Sawah di Sumbang
                            </h3>
                            <div className="flex items-center gap-3 text-xs font-medium text-white/80 tabular-nums">
                                <span className="flex items-center gap-1">
                                    <Calendar className="size-3.5" />
                                    24 Oktober 2024
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <User className="size-3.5" />
                                    Dinas Pertanian Banyumas
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Trending Sidebar (Right - 4 Cols) */}
                    <div className="flex flex-col rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm lg:col-span-4">
                        <h3 className="mb-3 border-b border-border/60 pb-2 text-xs font-bold text-muted-foreground">
                            Informasi Terpopuler
                        </h3>

                        <div className="flex flex-col divide-y divide-border/60">
                            {trendingNews.map((news) => (
                                <a
                                    key={news.title}
                                    href="#berita"
                                    className="group flex items-center gap-3 rounded-lg px-1.5 py-2.5 transition-colors hover:bg-muted/40"
                                >
                                    <div className="size-14 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                                        <img
                                            src={news.image}
                                            alt={news.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="flex min-w-0 flex-col gap-0.5">
                                        <span className="text-[10px] font-semibold text-primary">
                                            {news.category}
                                        </span>
                                        <h4 className="line-clamp-2 text-xs font-semibold text-foreground group-hover:text-primary">
                                            {news.title}
                                        </h4>
                                        <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {news.date}
                                        </span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* PRODUK UNGGULAN DAERAH SECTION */}
            <section id="produk" className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold tracking-tight text-foreground">
                            Etalase Produk Unggulan
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Jenis produk lokal panen segar tanpa perantara
                            spekulan
                        </p>
                    </div>
                    <Link
                        href="/katalog"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                        <span>Lihat Semua Katalog</span>
                        <ArrowRight className="size-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {displayProducts.map((product) => (
                        <div
                            key={product.id}
                            className="group flex flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm transition-colors"
                        >
                            <div className="relative h-40 w-full overflow-hidden bg-muted">
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : (
                                    <GambarProduk nama={product.name} />
                                )}
                                <div className="absolute top-2.5 left-2.5">
                                    <Badge variant="default">
                                        {product.category}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                                <div className="space-y-1">
                                    <h3 className="line-clamp-1 text-xs font-semibold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                                        {product.name}
                                    </h3>
                                    <p className="line-clamp-2 text-[11px] text-muted-foreground">
                                        {product.description}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between border-t border-border/60 pt-2">
                                    <div className="flex min-w-0 items-center gap-1 text-xs font-semibold text-primary">
                                        <MapPin
                                            className="size-3.5 shrink-0 text-primary"
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">
                                            {product.kecamatan}
                                        </span>
                                    </div>
                                    <Link
                                        href={product.href}
                                        className="shrink-0 text-[11px] font-medium text-muted-foreground hover:text-primary"
                                    >
                                        Detail →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
