import { STATUS_STOK } from '@/constants/statuses';
import type { StatusStok } from '@/constants/statuses';
import type { ProdukKatalog } from '@/types/dashboard';

/**
 * Peta gambar per kata kunci nama jenis produk. Hanya pasangan yang citranya
 * benar-benar mewakili jenis produk tersebut yang didaftarkan di sini.
 *
 * Sengaja tanpa cadangan generik: memakai foto beras untuk `Kopi Arabika`
 * adalah salah saji di etalase resmi, jadi ketiadaan kecocokan dikembalikan
 * sebagai `null` dan kartu menampilkan penanda netral tanpa foto.
 */
const GAMBAR_PRODUK: Record<string, string> = {
    padi: '/images/landing/product-beras.webp',
    beras: '/images/landing/product-beras.webp',
    cabai: '/images/landing/product-cabai.webp',
    cabe: '/images/landing/product-cabai.webp',
    rawit: '/images/landing/product-cabai.webp',
    jagung: '/images/landing/news-jagung.webp',
    selada: '/images/landing/product-selada.webp',
    sayur: '/images/landing/product-selada.webp',
    gula: '/images/landing/product-gula.webp',
    aren: '/images/landing/product-gula.webp',
};

/**
 * Gambar katalog untuk sebuah jenis produk berdasarkan kata kunci namanya,
 * atau `null` bila tidak ada foto yang mewakili jenis produk itu.
 */
export function getGambarProduk(namaJenis?: string): string | null {
    if (!namaJenis) {
        return null;
    }

    const nama = namaJenis.toLowerCase();

    for (const kataKunci of Object.keys(GAMBAR_PRODUK)) {
        if (nama.includes(kataKunci)) {
            return GAMBAR_PRODUK[kataKunci];
        }
    }

    return null;
}

/** Baris katalog berjenis bibit pohon memakai satuan `Batang`, bukan berat. */
export function satuanStokProduk(produk: ProdukKatalog): 'berat' | 'batang' {
    return produk.jenis_produk?.type === 'bibit_pohon' ? 'batang' : 'berat';
}

/**
 * Status stok katalog diturunkan dari jumlah stok: `Tersedia` bila masih ada,
 * `Habis` bila nol. `Menunggu Panen` tidak dapat diturunkan dari jumlah saja.
 * Label mengikuti STATUS_STOK (KAMUS_KOSAKATA.md Bab 5.3).
 */
export function statusStokProduk(stok: number): StatusStok {
    return stok > 0 ? STATUS_STOK.TERSEDIA : STATUS_STOK.HABIS;
}

export const TEKS_TANPA_PENANAMAN_AKTIF =
    'Tidak ada penanaman aktif untuk produk ini.';

const BULAN_BAKU = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Ags',
    'Sep',
    'Okt',
    'Nov',
    'Des',
] as const;

/**
 * Format tanggal ISO `YYYY-MM-DD` menjadi format baku `<D> <Mmm> <YYYY>`
 * sesuai KAMUS_KOSAKATA.md Bab 9.3 (tanpa ketergantungan zona waktu browser).
 */
export function formatTanggalPanenTerdekat(tanggalIso: string): string {
    const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggalIso.trim());

    if (!cocok) {
        return tanggalIso;
    }

    const tahun = Number(cocok[1]);
    const indeksBulan = Number(cocok[2]) - 1;
    const hari = Number(cocok[3]);
    const namaBulan = BULAN_BAKU[indeksBulan];

    if (!namaBulan || hari < 1 || hari > 31) {
        return tanggalIso;
    }

    return `${hari} ${namaBulan} ${tahun}`;
}

/**
 * Hitung mundur menuju panen sesuai KAMUS_KOSAKATA.md Bab 9.1:
 * `Hari Ini` bila <= 0, selain itu `H-<N>`.
 */
export function formatHitungMundurPanen(sisaHari: number): string {
    if (sisaHari <= 0) {
        return 'Hari Ini';
    }

    return `H-${sisaHari}`;
}
