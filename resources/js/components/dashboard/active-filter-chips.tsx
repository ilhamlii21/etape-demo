/**
 * Chip penyaring aktif untuk baris alat halaman daftar (kamus bab 16, seksi
 * Penyaring Terlihat).
 *
 * Halaman daftar menyaring lebih banyak daripada yang dikendalikan baris alat:
 * `id` dari tautan entitas, `chapter_pasar_id` dari peran, atau parameter URL
 * yang tidak punya kontrol di halaman tujuan. Tanpa chip, pengguna tidak tahu
 * kenapa daftarnya pendek dan tidak punya cara melepasnya.
 *
 * Rupanya mengikuti permukaan kontrol lain di baris alat — input, pemilih, dan
 * tombol ekspor memakai `bg-card` dengan `border-border/80` — supaya chip
 * terbaca sebagai kontrol yang bisa dilepas, bukan keterangan pasif. Nilai
 * penyaring dinaikkan ke `text-foreground`: itulah bagian yang dibaca orang,
 * sementara awalan dan nama penyaring cukup menemaninya.
 *
 * Komponen ini DOM murni dan tidak menyentuh `DataTable`; halaman menaruhnya
 * sendiri, jadi tabel di layar kecil pun ikut mendapatkannya.
 */
import { X } from 'lucide-react';
import {
    LABEL_CHIP_LINGKUP,
    LABEL_CHIP_SARING,
    LABEL_CHIP_TANPA_NAMA,
    LABEL_LEPAS_SARING,
} from '@/constants/filters';
import { cn } from '@/lib/utils';

export interface PenyaringAktif {
    /** Kunci unik chip; biasanya nama parameter URL atau nama penyaring. */
    kunci: string;
    /** Nama penyaring, contoh `Chapter`, `Kecamatan`, `Bidang`. */
    label: string;
    /** Nilai yang sedang berlaku; `null` bila entitasnya tidak ada di daftar. */
    nilai: string | null;
    /** Dijalankan saat chip dilepas; `undefined` menjadikan chip statis. */
    onLepas?: () => void;
}

interface ActiveFilterChipsProps {
    /** Penyaring yang dipilih pengguna; setiap chip punya tombol lepas. */
    saring?: PenyaringAktif[];
    /**
     * Penyaring yang datang dari peran pengguna; bentuknya sama persis dengan
     * chip saring, hanya awalannya yang berbeda dan tombolnya tidak ada —
     * batas yang tidak bisa diubah tidak boleh tampak seperti bisa diubah.
     */
    lingkup?: PenyaringAktif[];
}

function Chip({
    awalan,
    label,
    nilai,
    onLepas,
}: {
    awalan: string;
    label: string;
    nilai: string | null;
    onLepas?: () => void;
}) {
    return (
        <span
            className={cn(
                'inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border/80 bg-card py-0.5 pl-2.5 text-xs text-muted-foreground transition-colors duration-150',
                onLepas ? 'pr-1' : 'pr-2.5',
            )}
        >
            <span className="whitespace-nowrap">
                {awalan} {label}:
            </span>
            <span className="max-w-[14rem] truncate font-medium text-foreground">
                {nilai ?? LABEL_CHIP_TANPA_NAMA}
            </span>
            {onLepas && (
                <button
                    type="button"
                    onClick={onLepas}
                    aria-label={`${LABEL_LEPAS_SARING} ${label}`}
                    className="touch-target flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden"
                >
                    <X className="size-3" />
                </button>
            )}
        </span>
    );
}

export function ActiveFilterChips({
    saring = [],
    lingkup = [],
}: ActiveFilterChipsProps) {
    if (saring.length === 0 && lingkup.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {lingkup.map((chip) => (
                <Chip
                    key={chip.kunci}
                    awalan={LABEL_CHIP_LINGKUP}
                    label={chip.label}
                    nilai={chip.nilai}
                />
            ))}

            {saring.map((chip) => (
                <Chip
                    key={chip.kunci}
                    awalan={LABEL_CHIP_SARING}
                    label={chip.label}
                    nilai={chip.nilai}
                    onLepas={chip.onLepas}
                />
            ))}
        </div>
    );
}

export default ActiveFilterChips;
