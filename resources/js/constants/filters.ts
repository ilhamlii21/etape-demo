/**
 * Teks penyaring aktif (kamus kosakata bab 16, seksi Penyaring Terlihat).
 *
 * Halaman daftar menyaring lebih banyak daripada yang dikendalikan baris alat:
 * `id` dari tautan entitas, lingkup peran, atau parameter URL yang tidak punya
 * kontrol di halaman tujuan. Chip di baris alat menyebut penyaring itu; berkas
 * ini menyimpan leksikonnya agar tidak ada halaman yang menulis satuannya
 * sendiri.
 */

/** Awalan chip penyaring yang bisa dilepas. */
export const LABEL_CHIP_SARING = 'Saring:';

/** Awalan chip penyaring yang datang dari peran pengguna, bukan pilihannya. */
export const LABEL_CHIP_LINGKUP = 'Lingkup:';

/** Pelengkap saat entitas penyaring tidak ada di daftar (terhapus atau di luar akses). */
export const LABEL_CHIP_TANPA_NAMA = 'Data tidak terbaca';

/** Tombol pelepas chip; nilainya dibacakan pembaca layar. */
export const LABEL_LEPAS_SARING = 'Lepas saring';

/** Nama penyaring per parameter URL yang tidak punya entitas bernama. */
export const LABEL_PARAM_SARING: Record<string, string> = {
    bidang: 'Bidang',
    bidang_id: 'Bidang',
    sub_bidang: 'Sub Bidang',
    sub_bidang_id: 'Sub Bidang',
    kategori: 'Kategori Produk',
    kategori_produk_id: 'Kategori Produk',
    chapter: 'Chapter',
    chapter_pasar_id: 'Chapter',
    kecamatan: 'Kecamatan',
    kecamatan_id: 'Kecamatan',
    status: 'Status',
};

/**
 * Pesan saat tautan entitas mendarat tanpa barisnya.
 *
 * Dua sebab tidak bisa dibedakan dari sisi klien: entitasnya sudah tidak ada,
 * atau halaman ini menyaringnya karena lingkup peran. Pesannya menyebut
 * keduanya supaya tidak menuduh yang salah.
 */
export const PESAN_TARGET_TIDAK_DITEMUKAN =
    'Data yang dituju tidak ditemukan atau di luar lingkup akses Anda.';
