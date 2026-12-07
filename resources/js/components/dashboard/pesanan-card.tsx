import { Eye, ShoppingBag } from 'lucide-react';
import {
    hitungRingkasanHargaSatuan,
    PesananItemsPreview,
    PesananKecamatanPreview,
} from '@/components/dashboard/pesanan-items-preview';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatRole } from '@/constants/roles';
import { TIPE_JENIS_PRODUK } from '@/constants/statuses';
import { cleanKecamatan, cn } from '@/lib/utils';
import type { Pesanan } from '@/types/dashboard';

export interface PesananCardProps {
    item: Pesanan;
    isFocused?: boolean;
    onViewDetail: (item: Pesanan) => void;
}

function isBibitPohon(tipe?: string | null): boolean {
    return tipe === TIPE_JENIS_PRODUK.BIBIT_POHON;
}

function formatRupiah(nominal: number | string | null | undefined): string {
    const nilai = Number(nominal ?? 0);

    if (!Number.isFinite(nilai)) {
        return 'Rp 0';
    }

    return `Rp ${Math.round(nilai).toLocaleString('id-ID')}`;
}

function formatTanggalPendek(value?: string | null): string {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function formatNamaChapter(nama: string): string {
    return nama.toLowerCase().startsWith('chapter') ? nama : `Chapter ${nama}`;
}

export default function PesananCard({
    item,
    isFocused = false,
    onViewDetail,
}: PesananCardProps) {
    const details = item.detail_pesanan ?? [];
    const detailUtama = details[0];
    const jenisUtama = detailUtama?.produk_katalog?.jenis_produk;
    const namaProdukUtama = jenisUtama?.nama_jenis ?? 'Pesanan Produk Katalog';
    const ringkasanHarga = hitungRingkasanHargaSatuan(details);

    let totalKg = 0;
    let totalBatang = 0;

    for (const d of details) {
        const tipe = d.produk_katalog?.jenis_produk?.type;

        if (isBibitPohon(tipe)) {
            totalBatang += Number(d.jumlah || 0);
        } else {
            totalKg += Number(d.jumlah || 0);
        }
    }

    const totalKuantitasTeks =
        [
            totalKg > 0 ? `${totalKg.toLocaleString('id-ID')} Kg` : null,
            totalBatang > 0
                ? `${totalBatang.toLocaleString('id-ID')} Batang`
                : null,
        ]
            .filter(Boolean)
            .join(' • ') || '0 Kg';

    const kecamatanUnikMap = new Map<
        string,
        NonNullable<
            NonNullable<typeof detailUtama>['produk_katalog']
        >['kecamatan']
    >();

    for (const d of details) {
        const kec = d.produk_katalog?.kecamatan;

        if (kec?.id && !kecamatanUnikMap.has(kec.id)) {
            kecamatanUnikMap.set(kec.id, kec);
        }
    }

    const daftarKecamatan = Array.from(kecamatanUnikMap.values()).filter(
        (k): k is NonNullable<typeof k> => Boolean(k),
    );
    const kecamatanPertama = daftarKecamatan[0];
    const kecamatanKedua = daftarKecamatan[1];

    const pembuat = item.pembuat;
    const labelPeranPembuat = pembuat?.role ? formatRole(pembuat.role) : '';
    const tampilkanPeranPembuat =
        Boolean(labelPeranPembuat) &&
        !pembuat?.nama?.toLowerCase().includes(labelPeranPembuat.toLowerCase());
    const kodePendek = `#${item.id.slice(0, 8)}`;

    return (
        <div
            data-row-id={item.id}
            className={cn(
                'flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-botanical-sm transition-colors duration-150',
                isFocused && 'row-focus-flash',
            )}
        >
            <div className="flex flex-col gap-3">
                {/* Blok 1: Identitas Pesanan */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground">
                            <ShoppingBag className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-1.5">
                                <h3
                                    className="truncate text-sm leading-snug font-bold text-foreground"
                                    title={namaProdukUtama}
                                >
                                    {jenisUtama ? (
                                        <EntityLink
                                            kind={ENTITY_KIND.JENIS_PRODUK}
                                            id={jenisUtama.id}
                                        >
                                            {namaProdukUtama}
                                        </EntityLink>
                                    ) : (
                                        namaProdukUtama
                                    )}
                                </h3>
                                <PesananItemsPreview
                                    item={item}
                                    onViewDetail={onViewDetail}
                                />
                            </div>
                            <p className="mt-0.5 truncate text-[11px] leading-snug text-muted-foreground tabular-nums">
                                {formatTanggalPendek(item.created_at)}
                            </p>
                        </div>
                    </div>

                    <span
                        className="inline-flex shrink-0 items-center rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-muted-foreground"
                        title={item.id}
                    >
                        {kodePendek}
                    </span>
                </div>

                {/* Blok 2: Pembuat Pesanan (Selaras ChapterPasarCard) */}
                {pembuat ? (
                    <div
                        className="flex min-w-0 items-center justify-between gap-2"
                        title={
                            pembuat.email
                                ? `${pembuat.nama} • ${pembuat.email}`
                                : pembuat.nama
                        }
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/60 text-[10px] font-bold text-muted-foreground">
                                {pembuat.nama?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <span className="truncate text-xs leading-snug font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.ADMIN}
                                    id={pembuat.id}
                                >
                                    {pembuat.nama}
                                </EntityLink>
                            </span>
                        </div>
                        {pembuat.chapter_pasar ? (
                            <span className="shrink-0 truncate text-[11px] leading-snug text-muted-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.CHAPTER}
                                    id={pembuat.chapter_pasar.id}
                                >
                                    {formatNamaChapter(
                                        pembuat.chapter_pasar.nama,
                                    )}
                                </EntityLink>
                            </span>
                        ) : (
                            tampilkanPeranPembuat && (
                                <span className="shrink-0 truncate text-[10px] leading-snug text-muted-foreground">
                                    {labelPeranPembuat}
                                </span>
                            )
                        )}
                    </div>
                ) : (
                    <span className="text-[11px] leading-snug text-muted-foreground">
                        -
                    </span>
                )}

                {/* Blok 3: Metrik Operasional 2x2 */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-3 border-t border-border/60 pt-3">
                    <div>
                        <p className="text-[11px] leading-tight font-medium text-muted-foreground">
                            Asal Pasokan
                        </p>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-sm leading-snug font-bold text-foreground">
                                    {kecamatanPertama ? (
                                        <EntityLink
                                            kind={ENTITY_KIND.KECAMATAN}
                                            id={kecamatanPertama.id}
                                        >
                                            Kec.{' '}
                                            {cleanKecamatan(
                                                kecamatanPertama.nama,
                                            )}
                                        </EntityLink>
                                    ) : (
                                        'Lintas Kecamatan'
                                    )}
                                </span>
                                <PesananKecamatanPreview
                                    daftarKecamatan={daftarKecamatan}
                                    item={item}
                                    onViewDetail={onViewDetail}
                                    displayedCount={2}
                                    variant="compact"
                                />
                            </div>
                            <span className="truncate text-[11px] leading-snug font-medium text-muted-foreground">
                                {kecamatanKedua ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.KECAMATAN}
                                        id={kecamatanKedua.id}
                                    >
                                        Kec.{' '}
                                        {cleanKecamatan(kecamatanKedua.nama)}
                                    </EntityLink>
                                ) : kecamatanPertama?.chapter_pasar ? (
                                    <EntityLink
                                        kind={ENTITY_KIND.CHAPTER}
                                        id={kecamatanPertama.chapter_pasar.id}
                                    >
                                        {formatNamaChapter(
                                            kecamatanPertama.chapter_pasar.nama,
                                        )}
                                    </EntityLink>
                                ) : (
                                    'Banyumas'
                                )}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-tight font-medium text-muted-foreground">
                            Kuantitas
                        </p>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <span className="truncate text-sm leading-snug font-bold text-foreground tabular-nums">
                                {totalKuantitasTeks}
                            </span>
                            <span className="truncate text-[11px] leading-snug font-medium text-muted-foreground tabular-nums">
                                {details.length.toLocaleString('id-ID')} Jenis
                                Produk
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-tight font-medium text-muted-foreground">
                            Harga Satuan
                        </p>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <span
                                className="truncate text-sm leading-snug font-bold text-foreground tabular-nums"
                                title={ringkasanHarga.labelHarga}
                            >
                                {ringkasanHarga.labelHarga}
                            </span>
                            <span className="truncate text-[11px] leading-snug font-medium text-muted-foreground tabular-nums">
                                {ringkasanHarga.labelSub}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[11px] leading-tight font-medium text-muted-foreground">
                            Total Harga
                        </p>
                        <div className="mt-1 flex flex-col gap-0.5">
                            <span className="truncate text-sm leading-snug font-bold text-foreground tabular-nums">
                                {formatRupiah(item.total_harga)}
                            </span>
                            <span className="truncate text-[11px] leading-snug font-medium text-muted-foreground">
                                Nilai Transaksi
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Blok 4: Aksi */}
            <div className="mt-3 flex items-center justify-end gap-1 border-t border-border/60 pt-2.5">
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewDetail(item)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Lihat Rincian Pesanan"
                    aria-label="Lihat Rincian Pesanan"
                >
                    <Eye className="size-3.5" />
                </Button>
            </div>
        </div>
    );
}
