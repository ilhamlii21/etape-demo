/**
 * Kontrak prop halaman statistik publik (Issue #232 / #233).
 */
export interface RingkasanStatistik {
    luas_lahan_aktif_m2: number; // potret terkini
    jumlah_petak_aktif: number;
    total_petani: number; // potret terkini
    jumlah_kecamatan_petani: number;
}

export interface ItemJenisProdukTeratas {
    peringkat: number; // 1..10
    jenis_id: string;
    nama_jenis: string;
    total_kg: number;
    persen: number; // 0..100, satu desimal koma di UI
}

export interface JenisProdukTeratas {
    total_kg: number; // total panen bulan terpilih (semua jenis)
    lainnya_kg: number;
    items: ItemJenisProdukTeratas[];
}

export interface StatistikFilters {
    tahun: number;
    bulan: number;
}

export interface StatistikPageProps {
    ringkasan: RingkasanStatistik;
    jenisProdukTeratas: JenisProdukTeratas;
    filters: StatistikFilters;
    tahunTersedia: number[];
}
