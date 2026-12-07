/**
 * Bahas penyaring URL yang bekerja tanpa kontrol di halaman tujuan.
 *
 * Parameter seperti `kecamatan` pada Pusat Pelaporan atau `chapter_pasar_id`
 * pada Kecamatan tidak punya pemilih di halaman itu, sehingga penyaringnya
 * tidak bisa dilepas. Fungsi ini mengumpulkan penyaring seperti itu menjadi
 * bahan chip, agar daftar yang pendek tidak jadi misteri.
 *
 * Penyaring yang sudah punya kontrol sendiri (tab, kata kunci pencarian,
 * pemilih induk) sengaja tidak ikut: baris alatnya sudah menjelaskannya.
 */
import { LABEL_PARAM_SARING } from '@/constants/filters';
import {
    PARAM_ID,
    PARAM_SEARCH,
    PARAM_SEKSI_KEY,
    PARAM_SORT,
    PARAM_TAB,
} from '@/constants/params';

/** Parameter yang sudah punya kontrol terlihat di hampir semua halaman daftar. */
const PARAM_BERTUAN: readonly string[] = [
    PARAM_ID,
    PARAM_SEARCH,
    PARAM_TAB,
    PARAM_SEKSI_KEY,
    PARAM_SORT,
    'page',
    'action',
    'focus',
    'view',
    'per_page',
];

/** Satu penyaring URL yang sedang berlaku. */
export interface PenyaringUrl {
    /** Nama parameter URL; dipakai halaman untuk menghapusnya. */
    kunci: string;
    /** Nama penyaring, contoh `Kecamatan`, `Chapter`. */
    label: string;
    /** Nilai apa adanya dari URL; `id` entitas, bukan nama tampilan. */
    nilai: string;
    /** Nilai siap tampil; nama entitas bila `namaEntitas` mengenalinya. */
    nilaiTampil: string;
}

/**
 * Nilai enum ditulis dengan garis bawah (`perlu_review`), sedangkan id memakai
 * tanda hubung. Hanya garis bawah yang diganti spasi: merusak id akan membuat
 * chip menampilkan UUID yang terpotong-potong tanpa guna.
 */
function rapikanNilai(nilai: string): string {
    return nilai.replace(/_/g, ' ').trim();
}

/**
 * Ambil penyaring URL yang tidak punya kontrol di halaman saat ini.
 *
 * `kecuali` menerima parameter yang memang dikendalikan halaman ini meski
 * namanya tidak lazim, sehingga halaman tidak perlu menampilkan chip untuk
 * penyaring yang sebenarnya bisa dilepas di tempat lain.
 *
 * `namaEntitas` menerjemahkan nilai mentah menjadi nama yang dibaca manusia —
 * id kecamatan menjadi namanya. Tanpa itu, chip menampilkan nilainya apa
 * adanya, yang untuk `id` berarti UUID.
 */
export function penyaringUrlTanpaKontrol(
    params: URLSearchParams,
    kecuali: readonly string[] = [],
    namaEntitas?: (kunci: string, nilai: string) => string | null,
): PenyaringUrl[] {
    const lewati = new Set<string>([...PARAM_BERTUAN, ...kecuali]);
    const hasil: PenyaringUrl[] = [];

    params.forEach((nilai, kunci) => {
        if (lewati.has(kunci) || nilai === '' || nilai === 'all') {
            return;
        }

        hasil.push({
            kunci,
            label: LABEL_PARAM_SARING[kunci] ?? rapikanNilai(kunci),
            nilai,
            nilaiTampil: namaEntitas?.(kunci, nilai) ?? rapikanNilai(nilai),
        });
    });

    return hasil;
}
