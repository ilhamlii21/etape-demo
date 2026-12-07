<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PolaPanen;
use App\Enums\StatusLahan;
use App\Enums\StatusPenanaman;
use App\Enums\StatusPengajuan;
use App\Enums\SumberPencatatan;
use App\Enums\TipePengajuan;
use App\Models\Bidang;
use App\Models\ChapterPasar;
use App\Models\JenisTanaman;
use App\Models\KategoriProduk;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\LaporanPanen;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\SubBidang;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\Uid\Uuid;

/**
 * Seeder data resmi Admin, Chapter Pasar, dan CPCL Petani Milenial Chapter Ajibarang.
 *
 * Mengisi:
 * - Super Admin: Pak Fuad
 * - Admin Pusat: Reyner
 * - Chapter Ajibarang beserta 4 kecamatan binaannya (Ajibarang, Gumelar, Pekuncen, Tumiyang)
 * - Admin Chapter: Pak Widodo (Chapter Ajibarang)
 * - 31 Jenis Produk Komoditas Baku (Bidang, Sub-Bidang, Kategori)
 * - 71 Petani Milenial Chapter Ajibarang
 * - 85 Lahan Pertanian (Total Luas: 246.350 m²)
 * - 65 Penanaman (Total Populasi: 196.524 tanaman) & 27 realisasi Laporan Panen
 */
class AdminDanChapterSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Fixed namespace UUID untuk idempoten deterministic UUID v5.
     */
    private const UUID_NAMESPACE = '00000000-0000-0000-0000-000000000000';

    /**
     * Data Ref_Kecamatan binaan Chapter Ajibarang.
     *
     * @var list<array{id: string, nama: string, chapter: string}>
     */
    private const KECAMATAN_DATA = [
        ['id' => 'K01', 'nama' => 'Ajibarang', 'chapter' => 'Ajibarang'],
        ['id' => 'K02', 'nama' => 'Gumelar', 'chapter' => 'Ajibarang'],
        ['id' => 'K03', 'nama' => 'Pekuncen', 'chapter' => 'Ajibarang'],
        ['id' => 'K04', 'nama' => 'Tumiyang', 'chapter' => 'Ajibarang'],
    ];

    /**
     * Data 31 Jenis Komoditas Baku (Ref_JenisProduk).
     *
     * @var list<array{id: string, nama: string, bidang: string, sub_bidang: string, kategori: string, hst: ?int, jumlah_panen: ?int, interval: ?int}>
     */
    private const JENIS_DATA = [
        ['id' => 'J01', 'nama' => 'Anggur', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Buah', 'hst' => null, 'jumlah_panen' => null, 'interval' => null],
        ['id' => 'J02', 'nama' => 'Melon', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Buah', 'hst' => 65, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J03', 'nama' => 'Pepaya', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Buah', 'hst' => 210, 'jumlah_panen' => 30, 'interval' => 7],
        ['id' => 'J04', 'nama' => 'Pisang', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Buah', 'hst' => 365, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J05', 'nama' => 'Buncis', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 45, 'jumlah_panen' => 8, 'interval' => 2],
        ['id' => 'J06', 'nama' => 'Cabai Merah Besar (CMB)', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 75, 'jumlah_panen' => 15, 'interval' => 4],
        ['id' => 'J07', 'nama' => 'Cabai Merah Keriting (CMK)', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 80, 'jumlah_panen' => 15, 'interval' => 4],
        ['id' => 'J08', 'nama' => 'Cabai Rawit', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 95, 'jumlah_panen' => 20, 'interval' => 7],
        ['id' => 'J09', 'nama' => 'Baby Corn (Putren)', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 55, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J10', 'nama' => 'Jagung Manis', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 75, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J11', 'nama' => 'Kacang Panjang', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 50, 'jumlah_panen' => 15, 'interval' => 2],
        ['id' => 'J12', 'nama' => 'Gambas', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 40, 'jumlah_panen' => 10, 'interval' => 2],
        ['id' => 'J13', 'nama' => 'Pare', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 40, 'jumlah_panen' => 15, 'interval' => 3],
        ['id' => 'J14', 'nama' => 'Terong Ungu', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 70, 'jumlah_panen' => 15, 'interval' => 7],
        ['id' => 'J15', 'nama' => 'Timun Hijau', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 35, 'jumlah_panen' => 8, 'interval' => 2],
        ['id' => 'J16', 'nama' => 'Tomat', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 70, 'jumlah_panen' => 10, 'interval' => 3],
        ['id' => 'J17', 'nama' => 'Kembang Kol', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Bunga', 'hst' => 45, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J18', 'nama' => 'Kangkung', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Daun', 'hst' => 25, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J19', 'nama' => 'Sawi Pakcoy', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Daun', 'hst' => 30, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J20', 'nama' => 'Sawi Caisim', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Daun', 'hst' => 25, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J21', 'nama' => 'Sawi Putih', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Daun', 'hst' => 60, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J22', 'nama' => 'Selada', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Daun', 'hst' => 30, 'jumlah_panen' => 4, 'interval' => 14],
        ['id' => 'J23', 'nama' => 'Bawang Merah', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Umbi', 'hst' => 60, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J24', 'nama' => 'Kacang', 'bidang' => 'Pertanian', 'sub_bidang' => 'Tanaman Pangan', 'kategori' => 'Kacang-kacangan', 'hst' => null, 'jumlah_panen' => null, 'interval' => null],
        ['id' => 'J25', 'nama' => 'Kacang Hijau', 'bidang' => 'Pertanian', 'sub_bidang' => 'Tanaman Pangan', 'kategori' => 'Kacang-kacangan', 'hst' => 60, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J26', 'nama' => 'Jagung', 'bidang' => 'Pertanian', 'sub_bidang' => 'Tanaman Pangan', 'kategori' => 'Serealia', 'hst' => 100, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J27', 'nama' => 'Timun Baby', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 30, 'jumlah_panen' => 15, 'interval' => 1],
        ['id' => 'J28', 'nama' => 'Edamame', 'bidang' => 'Pertanian', 'sub_bidang' => 'Tanaman Pangan', 'kategori' => 'Kacang-kacangan', 'hst' => 65, 'jumlah_panen' => 1, 'interval' => null],
        ['id' => 'J29', 'nama' => 'Terung Hijau', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 70, 'jumlah_panen' => 15, 'interval' => 7],
        ['id' => 'J30', 'nama' => 'Terung Lurik/Lokal', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 70, 'jumlah_panen' => 15, 'interval' => 7],
        ['id' => 'J31', 'nama' => 'Sawi Pahit', 'bidang' => 'Pertanian', 'sub_bidang' => 'Hortikultura', 'kategori' => 'Sayuran Buah', 'hst' => 30, 'jumlah_panen' => 1, 'interval' => null],
    ];

    /**
     * Data 71 Petani Milenial Chapter Ajibarang.
     *
     * @var list<array{id: string, nama: string, tipe: string, kelompok: ?string, kontak: ?string, email: string}>
     */
    private const PETANI_DATA = [
        ['id' => 'P001', 'nama' => 'Kel. Tani Holti Samudra Muda', 'tipe' => 'Kelompok Tani', 'kelompok' => null, 'kontak' => '085290079584', 'email' => 'kt.holti.samudra.muda@etape.id'],
        ['id' => 'P002', 'nama' => 'Kel. Tani Holti Arkamuda (Wigiantoro)', 'tipe' => 'Kelompok Tani', 'kelompok' => null, 'kontak' => '082221518010', 'email' => 'kt.holti.arkamuda.wigiantoro@etape.id'],
        ['id' => 'P003', 'nama' => 'Kel. Tani Holti Arkamuda (H. Darto)', 'tipe' => 'Kelompok Tani', 'kelompok' => null, 'kontak' => '082221518010', 'email' => 'kt.holti.arkamuda.darto@etape.id'],
        ['id' => 'P004', 'nama' => 'Darsiman', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'darsiman@etape.id'],
        ['id' => 'P005', 'nama' => 'Aditya Hario Yudanto', 'tipe' => 'Individu', 'kelompok' => 'Pok. Arkamuda Gumelar', 'kontak' => '082224135360', 'email' => 'aditya.hario@etape.id'],
        ['id' => 'P006', 'nama' => 'Waluyo', 'tipe' => 'Individu', 'kelompok' => 'Poktan Maju Makmur', 'kontak' => null, 'email' => 'waluyo@etape.id'],
        ['id' => 'P007', 'nama' => 'Markonah', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'markonah@etape.id'],
        ['id' => 'P008', 'nama' => 'Tri Wahyudi', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081390790699', 'email' => 'tri.wahyudi@etape.id'],
        ['id' => 'P009', 'nama' => 'Nasam', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'nasam@etape.id'],
        ['id' => 'P010', 'nama' => 'Darwono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'darwono@etape.id'],
        ['id' => 'P011', 'nama' => 'Supri', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'supri@etape.id'],
        ['id' => 'P012', 'nama' => 'Rudiyanto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'rudiyanto@etape.id'],
        ['id' => 'P013', 'nama' => 'Safrian Aziz', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '082226650505', 'email' => 'safrian.aziz@etape.id'],
        ['id' => 'P014', 'nama' => 'Jaeni Ahmad', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081299068646', 'email' => 'jaeni.ahmad@etape.id'],
        ['id' => 'P015', 'nama' => 'Rumi', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'rumi@etape.id'],
        ['id' => 'P016', 'nama' => 'H. Darno', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'darno@etape.id'],
        ['id' => 'P017', 'nama' => 'Iwan', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '088806921926', 'email' => 'iwan@etape.id'],
        ['id' => 'P018', 'nama' => 'Saryono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'saryono@etape.id'],
        ['id' => 'P019', 'nama' => 'Mahfudin', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'mahfudin@etape.id'],
        ['id' => 'P020', 'nama' => 'Tarsan', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tarsan@etape.id'],
        ['id' => 'P021', 'nama' => 'Khamidi', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'khamidi@etape.id'],
        ['id' => 'P022', 'nama' => 'Kamali', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '08164284513', 'email' => 'kamali@etape.id'],
        ['id' => 'P023', 'nama' => 'Munaji Carkum', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'munaji.carkum@etape.id'],
        ['id' => 'P024', 'nama' => 'Gianto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081391620555', 'email' => 'gianto@etape.id'],
        ['id' => 'P025', 'nama' => 'Hafidz Ismawan', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '083116575000', 'email' => 'hafidz.ismawan@etape.id'],
        ['id' => 'P026', 'nama' => 'Wakiman', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'wakiman@etape.id'],
        ['id' => 'P027', 'nama' => 'Waryanto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'waryanto@etape.id'],
        ['id' => 'P028', 'nama' => 'Isworo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081329041428', 'email' => 'isworo@etape.id'],
        ['id' => 'P029', 'nama' => 'Aris Kentang Pasiraman', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'aris.kentang@etape.id'],
        ['id' => 'P030', 'nama' => 'H. Tito', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tito@etape.id'],
        ['id' => 'P031', 'nama' => 'Sudirman', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'sudirman@etape.id'],
        ['id' => 'P032', 'nama' => 'Darsono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'darsono@etape.id'],
        ['id' => 'P033', 'nama' => 'Waryono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'waryono@etape.id'],
        ['id' => 'P034', 'nama' => 'Tursin', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tursin@etape.id'],
        ['id' => 'P035', 'nama' => 'Jumedi', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'jumedi@etape.id'],
        ['id' => 'P036', 'nama' => 'Feriawan', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'feriawan@etape.id'],
        ['id' => 'P037', 'nama' => 'Seongko', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081282742425', 'email' => 'seongko@etape.id'],
        ['id' => 'P038', 'nama' => 'Kudrat', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'kudrat@etape.id'],
        ['id' => 'P039', 'nama' => 'Suwanto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'suwanto@etape.id'],
        ['id' => 'P040', 'nama' => 'Faturohman', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'faturohman@etape.id'],
        ['id' => 'P041', 'nama' => 'Karto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'karto@etape.id'],
        ['id' => 'P042', 'nama' => 'Bumdes Artha Lestari', 'tipe' => 'BUMDes', 'kelompok' => null, 'kontak' => '082326975659', 'email' => 'bumdes.artha.lestari@etape.id'],
        ['id' => 'P043', 'nama' => 'Bumdes Mamalasari Cibangkong', 'tipe' => 'BUMDes', 'kelompok' => null, 'kontak' => '085188175245', 'email' => 'bumdes.mamalasari.cibangkong@etape.id'],
        ['id' => 'P044', 'nama' => 'Riswan', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'riswan@etape.id'],
        ['id' => 'P045', 'nama' => 'Yudiarso', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'yudiarso@etape.id'],
        ['id' => 'P046', 'nama' => 'Kursin', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'kursin@etape.id'],
        ['id' => 'P047', 'nama' => 'Tasimah', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tasimah@etape.id'],
        ['id' => 'P048', 'nama' => 'Daryoto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'daryoto@etape.id'],
        ['id' => 'P049', 'nama' => 'Noviko Tenara', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'noviko.tenara@etape.id'],
        ['id' => 'P050', 'nama' => 'Natim', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'natim@etape.id'],
        ['id' => 'P051', 'nama' => 'Purwanto', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '081282742425', 'email' => 'purwanto@etape.id'],
        ['id' => 'P052', 'nama' => 'Armo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '083116575000', 'email' => 'armo@etape.id'],
        ['id' => 'P053', 'nama' => 'Kasirun', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '08989301630', 'email' => 'kasirun@etape.id'],
        ['id' => 'P054', 'nama' => 'Tarno', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tarno@etape.id'],
        ['id' => 'P055', 'nama' => 'Tiswo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'tiswo@etape.id'],
        ['id' => 'P056', 'nama' => 'Sugiyah', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'sugiyah@etape.id'],
        ['id' => 'P057', 'nama' => 'Sukardi', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'sukardi@etape.id'],
        ['id' => 'P058', 'nama' => 'Nasam', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'nasam2@etape.id'],
        ['id' => 'P059', 'nama' => 'Slamet', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'slamet@etape.id'],
        ['id' => 'P060', 'nama' => 'Warsono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'warsono@etape.id'],
        ['id' => 'P061', 'nama' => 'Dedi Muafif', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'dedi.muafif@etape.id'],
        ['id' => 'P062', 'nama' => 'Suswoyo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'suswoyo@etape.id'],
        ['id' => 'P063', 'nama' => 'Khamidin', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'khamidin@etape.id'],
        ['id' => 'P064', 'nama' => 'Paryono', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '0855406722', 'email' => 'paryono@etape.id'],
        ['id' => 'P065', 'nama' => 'Caram', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'caram@etape.id'],
        ['id' => 'P066', 'nama' => 'Sumarja', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '082229208851', 'email' => 'sumarja@etape.id'],
        ['id' => 'P067', 'nama' => 'Dirno', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'dirno@etape.id'],
        ['id' => 'P068', 'nama' => 'Sukismo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'sukismo@etape.id'],
        ['id' => 'P069', 'nama' => 'Sahirin', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'sahirin@etape.id'],
        ['id' => 'P070', 'nama' => 'Mukti Dhani Prastyo', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => null, 'email' => 'mukti.dhani@etape.id'],
        ['id' => 'P071', 'nama' => 'I Made Arsana', 'tipe' => 'Individu', 'kelompok' => null, 'kontak' => '082323402768', 'email' => 'made.arsana@etape.id'],
    ];

    /**
     * Data 85 Lahan Pertanian Milenial.
     *
     * @var list<array{id: string, petani_id: string, nama: string, kecamatan_id: string, luas: int, populasi: int}>
     */
    private const LAHAN_DATA = [
        ['id' => 'L001', 'petani_id' => 'P001', 'nama' => 'Kel. Tani Holti Samudra Muda (Aan Deli)', 'kecamatan_id' => 'K02', 'luas' => 1600, 'populasi' => 2200],
        ['id' => 'L002', 'petani_id' => 'P002', 'nama' => 'Kel. Tani Holti Arkamuda (Wigiantoro)', 'kecamatan_id' => 'K02', 'luas' => 2500, 'populasi' => 9000],
        ['id' => 'L003', 'petani_id' => 'P003', 'nama' => 'Kel. Tani Holti Arkamuda (H. Darto)', 'kecamatan_id' => 'K02', 'luas' => 3000, 'populasi' => 2200],
        ['id' => 'L004', 'petani_id' => 'P004', 'nama' => 'Darsiman', 'kecamatan_id' => 'K02', 'luas' => 1400, 'populasi' => 1000],
        ['id' => 'L005', 'petani_id' => 'P005', 'nama' => 'Aditya Hario Yudanto', 'kecamatan_id' => 'K02', 'luas' => 1200, 'populasi' => 2000],
        ['id' => 'L006', 'petani_id' => 'P006', 'nama' => 'Waluyo (Sufianto)', 'kecamatan_id' => 'K02', 'luas' => 700, 'populasi' => 7500],
        ['id' => 'L007', 'petani_id' => 'P007', 'nama' => 'Markonah', 'kecamatan_id' => 'K02', 'luas' => 2500, 'populasi' => 3000],
        ['id' => 'L008', 'petani_id' => 'P008', 'nama' => 'Tri Wahyudi', 'kecamatan_id' => 'K02', 'luas' => 700, 'populasi' => 1000],
        ['id' => 'L009', 'petani_id' => 'P009', 'nama' => 'Nasam', 'kecamatan_id' => 'K02', 'luas' => 3000, 'populasi' => 14200],
        ['id' => 'L010', 'petani_id' => 'P010', 'nama' => 'Darwono', 'kecamatan_id' => 'K02', 'luas' => 5000, 'populasi' => 20000],
        ['id' => 'L011', 'petani_id' => 'P011', 'nama' => 'Supri', 'kecamatan_id' => 'K02', 'luas' => 5000, 'populasi' => 20000],
        ['id' => 'L012', 'petani_id' => 'P012', 'nama' => 'Rudiyanto', 'kecamatan_id' => 'K02', 'luas' => 4000, 'populasi' => 4500],
        ['id' => 'L013', 'petani_id' => 'P013', 'nama' => 'Safrian Aziz', 'kecamatan_id' => 'K02', 'luas' => 4000, 'populasi' => 3500],
        ['id' => 'L014', 'petani_id' => 'P014', 'nama' => 'Jaeni Ahmad', 'kecamatan_id' => 'K02', 'luas' => 1400, 'populasi' => 1500],
        ['id' => 'L015', 'petani_id' => 'P015', 'nama' => 'Rumi', 'kecamatan_id' => 'K02', 'luas' => 1400, 'populasi' => 2000],
        ['id' => 'L016', 'petani_id' => 'P016', 'nama' => 'H. Darno', 'kecamatan_id' => 'K02', 'luas' => 2500, 'populasi' => 5000],
        ['id' => 'L017', 'petani_id' => 'P017', 'nama' => 'Iwan', 'kecamatan_id' => 'K03', 'luas' => 40000, 'populasi' => 16500],
        ['id' => 'L018', 'petani_id' => 'P018', 'nama' => 'Saryono', 'kecamatan_id' => 'K03', 'luas' => 420, 'populasi' => 2000],
        ['id' => 'L019', 'petani_id' => 'P019', 'nama' => 'Mahfudin', 'kecamatan_id' => 'K03', 'luas' => 2100, 'populasi' => 2500],
        ['id' => 'L020', 'petani_id' => 'P020', 'nama' => 'Tarsan', 'kecamatan_id' => 'K03', 'luas' => 420, 'populasi' => 500],
        ['id' => 'L021', 'petani_id' => 'P021', 'nama' => 'Khamidi', 'kecamatan_id' => 'K03', 'luas' => 700, 'populasi' => 1000],
        ['id' => 'L022', 'petani_id' => 'P022', 'nama' => 'Kamali', 'kecamatan_id' => 'K03', 'luas' => 3500, 'populasi' => 8000],
        ['id' => 'L023', 'petani_id' => 'P022', 'nama' => 'Kamali', 'kecamatan_id' => 'K03', 'luas' => 2500, 'populasi' => 6000],
        ['id' => 'L024', 'petani_id' => 'P023', 'nama' => 'Munaji Carkum', 'kecamatan_id' => 'K03', 'luas' => 350, 'populasi' => 0],
        ['id' => 'L025', 'petani_id' => 'P024', 'nama' => 'Gianto', 'kecamatan_id' => 'K03', 'luas' => 2000, 'populasi' => 3000],
        ['id' => 'L026', 'petani_id' => 'P025', 'nama' => 'Hafidz Ismawan', 'kecamatan_id' => 'K02', 'luas' => 700, 'populasi' => 2000],
        ['id' => 'L027', 'petani_id' => 'P026', 'nama' => 'Wakiman', 'kecamatan_id' => 'K02', 'luas' => 2800, 'populasi' => 3000],
        ['id' => 'L028', 'petani_id' => 'P026', 'nama' => 'Wakiman', 'kecamatan_id' => 'K02', 'luas' => 600, 'populasi' => 2000],
        ['id' => 'L029', 'petani_id' => 'P027', 'nama' => 'Waryanto', 'kecamatan_id' => 'K03', 'luas' => 840, 'populasi' => 3000],
        ['id' => 'L030', 'petani_id' => 'P028', 'nama' => 'Isworo', 'kecamatan_id' => 'K03', 'luas' => 30000, 'populasi' => 5000],
        ['id' => 'L031', 'petani_id' => 'P028', 'nama' => 'Isworo', 'kecamatan_id' => 'K03', 'luas' => 6000, 'populasi' => 3000],
        ['id' => 'L032', 'petani_id' => 'P028', 'nama' => 'Isworo', 'kecamatan_id' => 'K03', 'luas' => 4000, 'populasi' => 10000],
        ['id' => 'L033', 'petani_id' => 'P028', 'nama' => 'Isworo', 'kecamatan_id' => 'K03', 'luas' => 4500, 'populasi' => 6000],
        ['id' => 'L034', 'petani_id' => 'P028', 'nama' => 'Isworo', 'kecamatan_id' => 'K03', 'luas' => 6000, 'populasi' => 4000],
        ['id' => 'L035', 'petani_id' => 'P029', 'nama' => 'Aris Kentang Pasiraman', 'kecamatan_id' => 'K03', 'luas' => 10000, 'populasi' => 4000],
        ['id' => 'L036', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K03', 'luas' => 0, 'populasi' => 0],
        ['id' => 'L037', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K01', 'luas' => 2800, 'populasi' => 3000],
        ['id' => 'L038', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K01', 'luas' => 2500, 'populasi' => 0],
        ['id' => 'L039', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K03', 'luas' => 0, 'populasi' => 0],
        ['id' => 'L040', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K03', 'luas' => 0, 'populasi' => 0],
        ['id' => 'L041', 'petani_id' => 'P030', 'nama' => 'H. Tito', 'kecamatan_id' => 'K03', 'luas' => 0, 'populasi' => 0],
        ['id' => 'L042', 'petani_id' => 'P031', 'nama' => 'Sudirman', 'kecamatan_id' => 'K03', 'luas' => 700, 'populasi' => 4000],
        ['id' => 'L043', 'petani_id' => 'P032', 'nama' => 'Darsono', 'kecamatan_id' => 'K02', 'luas' => 1400, 'populasi' => 1500],
        ['id' => 'L044', 'petani_id' => 'P033', 'nama' => 'Waryono', 'kecamatan_id' => 'K02', 'luas' => 3000, 'populasi' => 20000],
        ['id' => 'L045', 'petani_id' => 'P034', 'nama' => 'Tursin', 'kecamatan_id' => 'K03', 'luas' => 1400, 'populasi' => 1600],
        ['id' => 'L046', 'petani_id' => 'P035', 'nama' => 'Jumedi', 'kecamatan_id' => 'K01', 'luas' => 6000, 'populasi' => 0],
        ['id' => 'L047', 'petani_id' => 'P036', 'nama' => 'Feriawan', 'kecamatan_id' => 'K01', 'luas' => 700, 'populasi' => 2000],
        ['id' => 'L048', 'petani_id' => 'P037', 'nama' => 'Seongko', 'kecamatan_id' => 'K02', 'luas' => 1700, 'populasi' => 2750],
        ['id' => 'L049', 'petani_id' => 'P038', 'nama' => 'Kudrat', 'kecamatan_id' => 'K02', 'luas' => 7000, 'populasi' => 3900],
        ['id' => 'L050', 'petani_id' => 'P039', 'nama' => 'Suwanto', 'kecamatan_id' => 'K02', 'luas' => 7000, 'populasi' => 0],
        ['id' => 'L051', 'petani_id' => 'P040', 'nama' => 'Faturohman', 'kecamatan_id' => 'K01', 'luas' => 1050, 'populasi' => 2000],
        ['id' => 'L052', 'petani_id' => 'P041', 'nama' => 'Karto', 'kecamatan_id' => 'K01', 'luas' => 700, 'populasi' => 2000],
        ['id' => 'L053', 'petani_id' => 'P042', 'nama' => 'Bumdes Artha Lestari', 'kecamatan_id' => 'K02', 'luas' => 3500, 'populasi' => 2000],
        ['id' => 'L054', 'petani_id' => 'P043', 'nama' => 'Bumdes Mamalasari Cibangkong (Agus)', 'kecamatan_id' => 'K03', 'luas' => 1800, 'populasi' => 324],
        ['id' => 'L055', 'petani_id' => 'P042', 'nama' => 'Bumdes Artha Lestari', 'kecamatan_id' => 'K02', 'luas' => 10000, 'populasi' => 0],
        ['id' => 'L056', 'petani_id' => 'P044', 'nama' => 'Riswan', 'kecamatan_id' => 'K02', 'luas' => 70, 'populasi' => 1000],
        ['id' => 'L057', 'petani_id' => 'P045', 'nama' => 'Yudiarso', 'kecamatan_id' => 'K02', 'luas' => 100, 'populasi' => 500],
        ['id' => 'L058', 'petani_id' => 'P005', 'nama' => 'Aditya Hario Yudanto', 'kecamatan_id' => 'K02', 'luas' => 3500, 'populasi' => 8000],
        ['id' => 'L059', 'petani_id' => 'P046', 'nama' => 'Kursin', 'kecamatan_id' => 'K02', 'luas' => 3500, 'populasi' => 5000],
        ['id' => 'L060', 'petani_id' => 'P047', 'nama' => 'Tasimah', 'kecamatan_id' => 'K02', 'luas' => 1000, 'populasi' => 3000],
        ['id' => 'L061', 'petani_id' => 'P048', 'nama' => 'Daryoto', 'kecamatan_id' => 'K01', 'luas' => 1000, 'populasi' => 0],
        ['id' => 'L062', 'petani_id' => 'P049', 'nama' => 'Noviko Tenara', 'kecamatan_id' => 'K02', 'luas' => 1000, 'populasi' => 1000],
        ['id' => 'L063', 'petani_id' => 'P050', 'nama' => 'Natim (Khoerul Sigit)', 'kecamatan_id' => 'K02', 'luas' => 1050, 'populasi' => 6000],
        ['id' => 'L064', 'petani_id' => 'P051', 'nama' => 'Purwanto', 'kecamatan_id' => 'K02', 'luas' => 0, 'populasi' => 1200],
        ['id' => 'L065', 'petani_id' => 'P052', 'nama' => 'Armo', 'kecamatan_id' => 'K02', 'luas' => 600, 'populasi' => 1000],
        ['id' => 'L066', 'petani_id' => 'P053', 'nama' => 'Kasirun', 'kecamatan_id' => 'K02', 'luas' => 2800, 'populasi' => 750],
        ['id' => 'L067', 'petani_id' => 'P054', 'nama' => 'Tarno', 'kecamatan_id' => 'K03', 'luas' => 7000, 'populasi' => 0],
        ['id' => 'L068', 'petani_id' => 'P055', 'nama' => 'Tiswo', 'kecamatan_id' => 'K04', 'luas' => 700, 'populasi' => 0],
        ['id' => 'L069', 'petani_id' => 'P056', 'nama' => 'Sugiyah', 'kecamatan_id' => 'K02', 'luas' => 200, 'populasi' => 0],
        ['id' => 'L070', 'petani_id' => 'P057', 'nama' => 'Sukardi', 'kecamatan_id' => 'K01', 'luas' => 0, 'populasi' => 5000],
        ['id' => 'L071', 'petani_id' => 'P058', 'nama' => 'Nasam', 'kecamatan_id' => 'K01', 'luas' => 1400, 'populasi' => 10000],
        ['id' => 'L072', 'petani_id' => 'P059', 'nama' => 'Slamet', 'kecamatan_id' => 'K02', 'luas' => 1000, 'populasi' => 0],
        ['id' => 'L073', 'petani_id' => 'P060', 'nama' => 'Warsono', 'kecamatan_id' => 'K01', 'luas' => 1500, 'populasi' => 100],
        ['id' => 'L074', 'petani_id' => 'P061', 'nama' => 'Dedi Muafif', 'kecamatan_id' => 'K03', 'luas' => 1500, 'populasi' => 1000],
        ['id' => 'L075', 'petani_id' => 'P062', 'nama' => 'Suswoyo', 'kecamatan_id' => 'K03', 'luas' => 1000, 'populasi' => 0],
        ['id' => 'L076', 'petani_id' => 'P063', 'nama' => 'Khamidin', 'kecamatan_id' => 'K03', 'luas' => 0, 'populasi' => 0],
        ['id' => 'L077', 'petani_id' => 'P064', 'nama' => 'Paryono', 'kecamatan_id' => 'K02', 'luas' => 1100, 'populasi' => 4200],
        ['id' => 'L078', 'petani_id' => 'P065', 'nama' => 'Caram', 'kecamatan_id' => 'K02', 'luas' => 500, 'populasi' => 2700],
        ['id' => 'L079', 'petani_id' => 'P066', 'nama' => 'Sumarja', 'kecamatan_id' => 'K02', 'luas' => 1000, 'populasi' => 3500],
        ['id' => 'L080', 'petani_id' => 'P067', 'nama' => 'Dirno', 'kecamatan_id' => 'K02', 'luas' => 1400, 'populasi' => 200],
        ['id' => 'L081', 'petani_id' => 'P068', 'nama' => 'Sukismo', 'kecamatan_id' => 'K02', 'luas' => 1200, 'populasi' => 2000],
        ['id' => 'L082', 'petani_id' => 'P069', 'nama' => 'Sahirin', 'kecamatan_id' => 'K02', 'luas' => 1200, 'populasi' => 16000],
        ['id' => 'L083', 'petani_id' => 'P069', 'nama' => 'Sahirin', 'kecamatan_id' => 'K02', 'luas' => 700, 'populasi' => 2000],
        ['id' => 'L084', 'petani_id' => 'P070', 'nama' => 'Mukti Dhani Prastyo', 'kecamatan_id' => 'K01', 'luas' => 1050, 'populasi' => 0],
        ['id' => 'L085', 'petani_id' => 'P071', 'nama' => 'I Made Arsana', 'kecamatan_id' => 'K03', 'luas' => 700, 'populasi' => 500],
    ];

    /**
     * Data 65 Penanaman Komoditas Milenial yang memiliki tanggal tanam valid.
     *
     * @var list<array{id: string, lahan_id: string, jenis_id: string, nama_jenis: string, populasi: int, tgl_tanam: string, tgl_panen: ?string, panen_kg: ?int}>
     */
    private const PENANAMAN_DATA = [
        ['id' => 'T001', 'lahan_id' => 'L001', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 1000, 'tgl_tanam' => '2026-08-17', 'tgl_panen' => '2026-09-16', 'panen_kg' => 500],
        ['id' => 'T002', 'lahan_id' => 'L001', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 200, 'tgl_tanam' => '2026-08-15', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T003', 'lahan_id' => 'L001', 'jenis_id' => 'J18', 'nama_jenis' => 'Kangkung', 'populasi' => 1000, 'tgl_tanam' => '2026-08-18', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T004', 'lahan_id' => 'L002', 'jenis_id' => 'J19', 'nama_jenis' => 'Sawi Pakcoy', 'populasi' => 5000, 'tgl_tanam' => '2026-07-09', 'tgl_panen' => '2026-09-10', 'panen_kg' => 2500],
        ['id' => 'T005', 'lahan_id' => 'L002', 'jenis_id' => 'J05', 'nama_jenis' => 'Buncis', 'populasi' => 2000, 'tgl_tanam' => '2026-09-15', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T006', 'lahan_id' => 'L002', 'jenis_id' => 'J17', 'nama_jenis' => 'Kembang Kol', 'populasi' => 1000, 'tgl_tanam' => '2026-05-10', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T008', 'lahan_id' => 'L003', 'jenis_id' => 'J07', 'nama_jenis' => 'Cabai Merah Keriting (CMK)', 'populasi' => 2200, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => '2026-10-25', 'panen_kg' => 2200],
        ['id' => 'T009', 'lahan_id' => 'L004', 'jenis_id' => 'J09', 'nama_jenis' => 'Baby Corn (Putren)', 'populasi' => 1000, 'tgl_tanam' => '2026-10-08', 'tgl_panen' => '2026-10-30', 'panen_kg' => 100],
        ['id' => 'T010', 'lahan_id' => 'L005', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 2000, 'tgl_tanam' => '2026-07-04', 'tgl_panen' => '2026-07-15', 'panen_kg' => 1000],
        ['id' => 'T011', 'lahan_id' => 'L006', 'jenis_id' => 'J19', 'nama_jenis' => 'Sawi Pakcoy', 'populasi' => 5000, 'tgl_tanam' => '2026-09-05', 'tgl_panen' => '2026-09-30', 'panen_kg' => 2000],
        ['id' => 'T012', 'lahan_id' => 'L006', 'jenis_id' => 'J19', 'nama_jenis' => 'Sawi Pakcoy', 'populasi' => 2500, 'tgl_tanam' => '2026-09-29', 'tgl_panen' => '2026-10-28', 'panen_kg' => 300],
        ['id' => 'T014', 'lahan_id' => 'L008', 'jenis_id' => 'J14', 'nama_jenis' => 'Terong Ungu', 'populasi' => 1000, 'tgl_tanam' => '2026-02-07', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T018', 'lahan_id' => 'L010', 'jenis_id' => 'J26', 'nama_jenis' => 'Jagung', 'populasi' => 20000, 'tgl_tanam' => '2026-06-29', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T019', 'lahan_id' => 'L011', 'jenis_id' => 'J26', 'nama_jenis' => 'Jagung', 'populasi' => 20000, 'tgl_tanam' => '2026-06-30', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T020', 'lahan_id' => 'L012', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 4500, 'tgl_tanam' => '2026-06-17', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T022', 'lahan_id' => 'L014', 'jenis_id' => 'J07', 'nama_jenis' => 'Cabai Merah Keriting (CMK)', 'populasi' => 1500, 'tgl_tanam' => '2026-08-05', 'tgl_panen' => '2026-10-09', 'panen_kg' => null],
        ['id' => 'T023', 'lahan_id' => 'L015', 'jenis_id' => 'J07', 'nama_jenis' => 'Cabai Merah Keriting (CMK)', 'populasi' => 2000, 'tgl_tanam' => '2026-03-11', 'tgl_panen' => '2026-07-02', 'panen_kg' => 1500],
        ['id' => 'T026', 'lahan_id' => 'L017', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 6000, 'tgl_tanam' => '2026-08-28', 'tgl_panen' => '2026-11-30', 'panen_kg' => 6000],
        ['id' => 'T030', 'lahan_id' => 'L018', 'jenis_id' => 'J17', 'nama_jenis' => 'Kembang Kol', 'populasi' => 2000, 'tgl_tanam' => '2026-07-29', 'tgl_panen' => '2026-09-07', 'panen_kg' => 500],
        ['id' => 'T033', 'lahan_id' => 'L020', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 500, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => '2026-09-07', 'panen_kg' => 125],
        ['id' => 'T035', 'lahan_id' => 'L022', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 3000, 'tgl_tanam' => '2026-06-22', 'tgl_panen' => '2026-09-05', 'panen_kg' => 3000],
        ['id' => 'T036', 'lahan_id' => 'L022', 'jenis_id' => 'J16', 'nama_jenis' => 'Tomat', 'populasi' => 5000, 'tgl_tanam' => '2026-08-15', 'tgl_panen' => '2026-10-25', 'panen_kg' => 5000],
        ['id' => 'T037', 'lahan_id' => 'L023', 'jenis_id' => 'J17', 'nama_jenis' => 'Kembang Kol', 'populasi' => 2000, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => '2026-10-26', 'panen_kg' => 400],
        ['id' => 'T038', 'lahan_id' => 'L023', 'jenis_id' => 'J19', 'nama_jenis' => 'Sawi Pakcoy', 'populasi' => 4000, 'tgl_tanam' => '2026-08-05', 'tgl_panen' => '2026-09-11', 'panen_kg' => 300],
        ['id' => 'T041', 'lahan_id' => 'L025', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 3000, 'tgl_tanam' => '2026-08-15', 'tgl_panen' => '2026-09-20', 'panen_kg' => 3000],
        ['id' => 'T046', 'lahan_id' => 'L027', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 3000, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => '2026-11-20', 'panen_kg' => 3500],
        ['id' => 'T050', 'lahan_id' => 'L031', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 3000, 'tgl_tanam' => '2026-08-11', 'tgl_panen' => '2026-09-15', 'panen_kg' => null],
        ['id' => 'T058', 'lahan_id' => 'L037', 'jenis_id' => 'J07', 'nama_jenis' => 'Cabai Merah Keriting (CMK)', 'populasi' => 3000, 'tgl_tanam' => '2026-07-05', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T059', 'lahan_id' => 'L038', 'jenis_id' => 'J03', 'nama_jenis' => 'Pepaya', 'populasi' => 0, 'tgl_tanam' => '2026-09-05', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T061', 'lahan_id' => 'L040', 'jenis_id' => 'J23', 'nama_jenis' => 'Bawang Merah', 'populasi' => 0, 'tgl_tanam' => '2026-09-09', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T062', 'lahan_id' => 'L041', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 0, 'tgl_tanam' => '2026-09-12', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T065', 'lahan_id' => 'L043', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 1500, 'tgl_tanam' => '2026-05-03', 'tgl_panen' => '2026-08-12', 'panen_kg' => 1000],
        ['id' => 'T066', 'lahan_id' => 'L044', 'jenis_id' => 'J26', 'nama_jenis' => 'Jagung', 'populasi' => 20000, 'tgl_tanam' => '2026-06-02', 'tgl_panen' => '2026-09-15', 'panen_kg' => 3000],
        ['id' => 'T067', 'lahan_id' => 'L045', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 1600, 'tgl_tanam' => '2026-09-02', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T070', 'lahan_id' => 'L047', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 2000, 'tgl_tanam' => '2026-08-21', 'tgl_panen' => '2026-09-12', 'panen_kg' => 600],
        ['id' => 'T071', 'lahan_id' => 'L048', 'jenis_id' => 'J13', 'nama_jenis' => 'Pare', 'populasi' => 250, 'tgl_tanam' => '2026-06-29', 'tgl_panen' => '2026-08-25', 'panen_kg' => null],
        ['id' => 'T072', 'lahan_id' => 'L048', 'jenis_id' => 'J10', 'nama_jenis' => 'Jagung Manis', 'populasi' => 1700, 'tgl_tanam' => '2026-07-15', 'tgl_panen' => '2026-09-25', 'panen_kg' => null],
        ['id' => 'T073', 'lahan_id' => 'L048', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 800, 'tgl_tanam' => '2026-08-21', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T074', 'lahan_id' => 'L049', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 2000, 'tgl_tanam' => '2026-08-01', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T075', 'lahan_id' => 'L049', 'jenis_id' => 'J26', 'nama_jenis' => 'Jagung', 'populasi' => 1500, 'tgl_tanam' => '2026-07-26', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T076', 'lahan_id' => 'L049', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 400, 'tgl_tanam' => '2026-06-05', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T079', 'lahan_id' => 'L051', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 2000, 'tgl_tanam' => '2026-08-29', 'tgl_panen' => '2026-10-01', 'panen_kg' => 1000],
        ['id' => 'T080', 'lahan_id' => 'L052', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 2000, 'tgl_tanam' => '2026-08-03', 'tgl_panen' => '2026-09-10', 'panen_kg' => 700],
        ['id' => 'T082', 'lahan_id' => 'L054', 'jenis_id' => 'J02', 'nama_jenis' => 'Melon', 'populasi' => 300, 'tgl_tanam' => '2026-09-29', 'tgl_panen' => '2026-12-03', 'panen_kg' => 600],
        ['id' => 'T083', 'lahan_id' => 'L054', 'jenis_id' => 'J01', 'nama_jenis' => 'Anggur', 'populasi' => 24, 'tgl_tanam' => '2026-10-15', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T085', 'lahan_id' => 'L056', 'jenis_id' => 'J23', 'nama_jenis' => 'Bawang Merah', 'populasi' => 1000, 'tgl_tanam' => '2026-08-02', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T086', 'lahan_id' => 'L057', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 500, 'tgl_tanam' => '2026-08-05', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T087', 'lahan_id' => 'L058', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 2000, 'tgl_tanam' => '2026-09-13', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T089', 'lahan_id' => 'L059', 'jenis_id' => 'J26', 'nama_jenis' => 'Jagung', 'populasi' => 5000, 'tgl_tanam' => '2026-07-02', 'tgl_panen' => '2026-10-05', 'panen_kg' => 2000],
        ['id' => 'T090', 'lahan_id' => 'L060', 'jenis_id' => 'J02', 'nama_jenis' => 'Melon', 'populasi' => 1000, 'tgl_tanam' => '2026-07-15', 'tgl_panen' => '2026-09-18', 'panen_kg' => 500],
        ['id' => 'T091', 'lahan_id' => 'L060', 'jenis_id' => 'J22', 'nama_jenis' => 'Selada', 'populasi' => 2000, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => '2026-09-19', 'panen_kg' => 70],
        ['id' => 'T093', 'lahan_id' => 'L062', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 1000, 'tgl_tanam' => '2026-08-20', 'tgl_panen' => null, 'panen_kg' => 1000],
        ['id' => 'T094', 'lahan_id' => 'L063', 'jenis_id' => 'J19', 'nama_jenis' => 'Sawi Pakcoy', 'populasi' => 5000, 'tgl_tanam' => '2026-09-10', 'tgl_panen' => '2026-10-04', 'panen_kg' => 200],
        ['id' => 'T095', 'lahan_id' => 'L063', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 1000, 'tgl_tanam' => '2026-08-27', 'tgl_panen' => '2026-09-23', 'panen_kg' => 150],
        ['id' => 'T096', 'lahan_id' => 'L064', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 1200, 'tgl_tanam' => '2026-02-10', 'tgl_panen' => '2026-12-11', 'panen_kg' => 1200],
        ['id' => 'T098', 'lahan_id' => 'L066', 'jenis_id' => 'J08', 'nama_jenis' => 'Cabai Rawit', 'populasi' => 750, 'tgl_tanam' => '2026-07-10', 'tgl_panen' => '2026-10-12', 'panen_kg' => null],
        ['id' => 'T099', 'lahan_id' => 'L068', 'jenis_id' => 'J23', 'nama_jenis' => 'Bawang Merah', 'populasi' => 0, 'tgl_tanam' => '2026-08-27', 'tgl_panen' => '2026-11-10', 'panen_kg' => null],
        ['id' => 'T100', 'lahan_id' => 'L069', 'jenis_id' => 'J20', 'nama_jenis' => 'Sawi Caisim', 'populasi' => 0, 'tgl_tanam' => '2026-09-20', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T101', 'lahan_id' => 'L070', 'jenis_id' => 'J23', 'nama_jenis' => 'Bawang Merah', 'populasi' => 5000, 'tgl_tanam' => '2026-08-19', 'tgl_panen' => '2026-10-18', 'panen_kg' => 2000],
        ['id' => 'T102', 'lahan_id' => 'L071', 'jenis_id' => 'J18', 'nama_jenis' => 'Kangkung', 'populasi' => 10000, 'tgl_tanam' => '2026-09-29', 'tgl_panen' => '2026-10-20', 'panen_kg' => 1000],
        ['id' => 'T103', 'lahan_id' => 'L072', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 0, 'tgl_tanam' => '2026-08-15', 'tgl_panen' => null, 'panen_kg' => 70],
        ['id' => 'T104', 'lahan_id' => 'L073', 'jenis_id' => 'J06', 'nama_jenis' => 'Cabai Merah Besar (CMB)', 'populasi' => 100, 'tgl_tanam' => '2026-08-05', 'tgl_panen' => '2026-10-10', 'panen_kg' => null],
        ['id' => 'T117', 'lahan_id' => 'L081', 'jenis_id' => 'J08', 'nama_jenis' => 'Cabai Rawit', 'populasi' => 2000, 'tgl_tanam' => '2026-09-20', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T118', 'lahan_id' => 'L082', 'jenis_id' => 'J23', 'nama_jenis' => 'Bawang Merah', 'populasi' => 16000, 'tgl_tanam' => '2026-09-12', 'tgl_panen' => null, 'panen_kg' => null],
        ['id' => 'T122', 'lahan_id' => 'L085', 'jenis_id' => 'J15', 'nama_jenis' => 'Timun Hijau', 'populasi' => 500, 'tgl_tanam' => '2026-09-08', 'tgl_panen' => '2026-10-12', 'panen_kg' => null],
    ];

    public function run(): void
    {
        Model::unguard();

        try {
            [$chapter, $adminChapter] = $this->semaiAdminDanChapter();
            $petaKecamatan = $this->semaiWilayah($chapter);
            $petaJenis = $this->semaiKlasifikasi();
            $petaPetani = $this->semaiPetani($chapter);
            $petaLahan = $this->semaiLahan($petaPetani, $petaKecamatan);
            $this->semaiPenanaman($petaLahan, $petaJenis, $adminChapter);
        } finally {
            Model::reguard();
        }
    }

    /**
     * @return array{0: ChapterPasar, 1: User}
     */
    private function semaiAdminDanChapter(): array
    {
        // 1. Super Admin: Pak Fuad
        User::updateOrCreate(
            ['email' => 'admin@etape.com'],
            [
                'nama' => 'Pak Fuad (Super Admin)',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'kontak' => '081234567890',
                'email_verified_at' => Carbon::now(),
            ]
        );

        // 2. Admin Pusat: Reyner
        User::updateOrCreate(
            ['email' => 'adminpusat@etape.com'],
            [
                'nama' => 'Reyner (Admin Pusat)',
                'password' => Hash::make('password'),
                'role' => 'admin_pusat',
                'kontak' => '081234567891',
                'email_verified_at' => Carbon::now(),
            ]
        );

        // 3. Chapter Ajibarang
        $chapter = ChapterPasar::firstOrCreate(['nama' => 'Chapter Ajibarang']);

        // 4. Admin Chapter: Pak Widodo (Chapter Ajibarang)
        $adminChapter = User::updateOrCreate(
            ['email' => 'arie@etape.com'],
            [
                'nama' => 'Pak Widodo (Ajibarang)',
                'password' => Hash::make('password'),
                'role' => 'admin_chapter',
                'chapter_pasar_id' => $chapter->id,
                'kontak' => '0855258691656',
                'email_verified_at' => Carbon::now(),
            ]
        );

        return [$chapter, $adminChapter];
    }

    /**
     * @return array<string, string> peta Kecamatan_ID sumber ke UUID model Kecamatan
     */
    private function semaiWilayah(ChapterPasar $chapter): array
    {
        $peta = [];

        foreach (self::KECAMATAN_DATA as $k) {
            $kecamatan = Kecamatan::firstOrCreate([
                'nama' => 'Kecamatan '.$k['nama'],
                'chapter_pasar_id' => $chapter->id,
            ]);
            $peta[$k['id']] = $kecamatan->id;
        }

        return $peta;
    }

    /**
     * @return array<string, JenisTanaman> peta Jenis_ID sumber ke model JenisTanaman
     */
    private function semaiKlasifikasi(): array
    {
        $peta = [];

        foreach (self::JENIS_DATA as $j) {
            $bidang = Bidang::firstOrCreate(['nama_bidang' => $j['bidang']]);
            $subBidang = SubBidang::firstOrCreate([
                'nama_sub_bidang' => $j['sub_bidang'],
                'bidang_id' => $bidang->id,
            ]);
            $kategori = KategoriProduk::firstOrCreate([
                'nama_kategori' => $j['kategori'],
                'sub_bidang_id' => $subBidang->id,
            ]);

            $pola = match (true) {
                $j['jumlah_panen'] === 1 => PolaPanen::SEKALI_PANEN,
                $j['jumlah_panen'] > 1 => PolaPanen::PANEN_BERULANG,
                default => null,
            };

            $interval = $pola === PolaPanen::PANEN_BERULANG ? $j['interval'] : null;
            $jumlahInterval = $pola === PolaPanen::PANEN_BERULANG ? $j['jumlah_panen'] : null;

            $jenis = JenisTanaman::firstOrCreate(
                ['nama_jenis' => $j['nama'], 'kategori_produk_id' => $kategori->id],
                [
                    'durasi_panen_hari' => $j['hst'],
                    'pola_panen' => $pola,
                    'interval_panen_hari' => $interval,
                    'jumlah_interval' => $jumlahInterval,
                ]
            );

            $peta[$j['id']] = $jenis;
        }

        return $peta;
    }

    /**
     * @return array<string, User> peta Petani_ID sumber ke model User petani
     */
    private function semaiPetani(ChapterPasar $chapter): array
    {
        $peta = [];

        foreach (self::PETANI_DATA as $p) {
            $petani = User::updateOrCreate(
                ['email' => $p['email']],
                [
                    'nama' => $p['nama'],
                    'password' => Hash::make('password'),
                    'role' => 'petani',
                    'kontak' => $p['kontak'],
                    'chapter_pasar_id' => $chapter->id,
                    'kelompok_tani' => $p['kelompok'],
                    'email_verified_at' => Carbon::now(),
                ]
            );

            $peta[$p['id']] = $petani;
        }

        return $peta;
    }

    /**
     * @param  array<string, User>  $petaPetani
     * @param  array<string, string>  $petaKecamatan
     * @return array<string, Lahan> peta Lahan_ID sumber ke model Lahan
     */
    private function semaiLahan(array $petaPetani, array $petaKecamatan): array
    {
        $peta = [];

        foreach (self::LAHAN_DATA as $l) {
            $lahanId = $this->deterministikUuid('lahan', $l['id']);
            $petani = $petaPetani[$l['petani_id']];
            $kecamatanId = $petaKecamatan[$l['kecamatan_id']];

            $lahan = Lahan::updateOrCreate(
                ['id' => $lahanId],
                [
                    'nama_lahan' => $l['nama'],
                    'user_id' => $petani->id,
                    'kecamatan_id' => $kecamatanId,
                    'luas_lahan' => (float) $l['luas'],
                    'kapasitas' => (int) $l['populasi'],
                    'status_lahan' => StatusLahan::AKTIF,
                ]
            );

            $peta[$l['id']] = $lahan;
        }

        return $peta;
    }

    /**
     * @param  array<string, Lahan>  $petaLahan
     * @param  array<string, JenisTanaman>  $petaJenis
     */
    private function semaiPenanaman(array $petaLahan, array $petaJenis, User $adminChapter): void
    {
        foreach (self::PENANAMAN_DATA as $t) {
            $penanamanId = $this->deterministikUuid('penanaman', $t['id']);
            $lahan = $petaLahan[$t['lahan_id']];
            $jenis = $petaJenis[$t['jenis_id']];

            $penanaman = Penanaman::updateOrCreate(
                ['id' => $penanamanId],
                [
                    'lahan_id' => $lahan->id,
                    'jenis_id' => $jenis->id,
                    'nama_jenis' => $t['nama_jenis'],
                    'tanggal_tanam' => $t['tgl_tanam'],
                    'populasi' => (int) $t['populasi'],
                    'status' => StatusPenanaman::DISETUJUI,
                ]
            );

            if ($t['tgl_panen'] !== null && $t['panen_kg'] !== null) {
                // Tanggal panen yang melebihi hari ini (2026-11-06) tetap tercatat sebagai jadwal
                // pada siklus tanam (Penanaman), namun belum menjadi realisasi hasil panen (LaporanPanen).
                if (Carbon::parse($t['tgl_panen'])->greaterThan(Carbon::parse('2026-11-06')->endOfDay())) {
                    continue;
                }

                $pengajuanId = $this->deterministikUuid('pengajuan_panen', $t['id']);
                $pengajuan = Pengajuan::updateOrCreate(
                    ['id' => $pengajuanId],
                    [
                        'user_id' => $lahan->user_id,
                        'tipe_pengajuan' => TipePengajuan::LAPORAN_PANEN,
                        'status' => StatusPengajuan::DISETUJUI,
                        'disetujuiOleh' => $adminChapter->id,
                        'resolved_at' => Carbon::parse($t['tgl_panen']),
                    ]
                );

                LaporanPanen::updateOrCreate(
                    ['penanaman_id' => $penanaman->id],
                    [
                        'pengajuan_id' => $pengajuan->id,
                        'lahan_id' => $penanaman->lahan_id,
                        'tanggal_laporan' => $t['tgl_panen'],
                        'jumlah_panen' => $t['panen_kg'],
                        'foto_url' => null,
                        'catatan' => 'Laporan panen realisasi CPCL Petani Milenial.',
                        'sumber_pencatatan' => SumberPencatatan::PETANI,
                    ]
                );
            }
        }
    }

    /**
     * Hasilkan UUID v5 deterministik berbasis namespace statis dan kode entitas.
     */
    public function deterministikUuid(string $entitas, string $kode): string
    {
        return Uuid::v5(
            Uuid::fromString(self::UUID_NAMESPACE),
            "etape:{$entitas}:{$kode}"
        )->toRfc4122();
    }
}
