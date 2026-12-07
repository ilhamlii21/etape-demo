import SlideOverDrawer from '@/components/dashboard/slide-over-drawer';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { formatRole } from '@/constants/roles';
import { TIPE_JENIS_PRODUK } from '@/constants/statuses';
import { cleanKecamatan } from '@/lib/utils';
import type { Kecamatan, Pesanan } from '@/types/dashboard';

interface PesananDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    pesanan: Pesanan | null;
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

function formatTanggalWaktu(value?: string | null): string {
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
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatNamaChapter(nama: string): string {
    return nama.toLowerCase().startsWith('chapter') ? nama : `Chapter ${nama}`;
}

export default function PesananDetailDrawer({
    isOpen,
    onClose,
    pesanan,
}: PesananDetailDrawerProps) {
    if (!pesanan) {
        return null;
    }

    const details = pesanan.detail_pesanan ?? [];
    let totalKg = 0;
    let totalBatang = 0;

    const kecMap = new Map<string, Kecamatan>();

    for (const detail of details) {
        const tipe = detail.produk_katalog?.jenis_produk?.type;

        if (isBibitPohon(tipe)) {
            totalBatang += Number(detail.jumlah || 0);
        } else {
            totalKg += Number(detail.jumlah || 0);
        }

        const kec = detail.produk_katalog?.kecamatan;

        if (kec?.id && !kecMap.has(kec.id)) {
            kecMap.set(kec.id, kec);
        }
    }

    const daftarKecamatan = Array.from(kecMap.values());

    const ringkasanKuantitas = [
        totalKg > 0 ? `${totalKg.toLocaleString('id-ID')} Kg` : null,
        totalBatang > 0
            ? `${totalBatang.toLocaleString('id-ID')} Batang`
            : null,
    ]
        .filter(Boolean)
        .join(' • ');

    const kodePendek = `#${pesanan.id.slice(0, 8)}`;
    const pembuat = pesanan.pembuat;
    const chapterPembuat = pembuat?.chapter_pasar;
    const labelPeran = pembuat?.role ? formatRole(pembuat.role) : '';
    const tampilkanPeran =
        Boolean(labelPeran) &&
        !pembuat?.nama?.toLowerCase().includes(labelPeran.toLowerCase());

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title={`Pesanan ${kodePendek}`}
            subtitle={formatTanggalWaktu(pesanan.created_at)}
            showBackButton={true}
            footer={
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onClose}
                        className="h-8.5 text-xs font-semibold"
                    >
                        Tutup
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 text-xs">
                {/* 1. Ringkasan 2 Metrik Utama */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Total Harga
                        </span>
                        <span className="mt-1 truncate text-base leading-snug font-bold text-foreground">
                            {formatRupiah(pesanan.total_harga)}
                        </span>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-3 tabular-nums shadow-xs">
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Total Kuantitas
                        </span>
                        <span className="mt-1 truncate text-base leading-snug font-bold text-foreground">
                            {ringkasanKuantitas || '0 Kg'}
                        </span>
                    </div>
                </div>

                {/* 2. Dibuat Oleh (Ringkas 1 Baris seperti ChapterPasarDetailDrawer) */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <span className="text-xs font-semibold text-foreground">
                        Dibuat Oleh
                    </span>
                    {pembuat ? (
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/60 text-[11px] font-bold text-muted-foreground">
                                {pembuat.nama?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-xs leading-snug font-semibold text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.ADMIN}
                                        id={pembuat.id}
                                        onClick={onClose}
                                    >
                                        {pembuat.nama}
                                    </EntityLink>
                                </p>
                                <p className="truncate text-[11px] leading-snug text-muted-foreground">
                                    {chapterPembuat ? (
                                        <>
                                            <EntityLink
                                                kind={ENTITY_KIND.CHAPTER}
                                                id={chapterPembuat.id}
                                                onClick={onClose}
                                            >
                                                {formatNamaChapter(
                                                    chapterPembuat.nama,
                                                )}
                                            </EntityLink>
                                            {pembuat.email
                                                ? ` • ${pembuat.email}`
                                                : ''}
                                        </>
                                    ) : tampilkanPeran ? (
                                        `${labelPeran}${pembuat.email ? ` • ${pembuat.email}` : ''}`
                                    ) : (
                                        (pembuat.email ?? '-')
                                    )}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <span className="text-[11px] text-muted-foreground">
                            -
                        </span>
                    )}
                </div>

                {/* 3. Asal Pasokan (Menampilkan Seluruh Kecamatan secara Utuh) */}
                {daftarKecamatan.length > 0 && (
                    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">
                                Asal Pasokan
                            </span>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                                {daftarKecamatan.length.toLocaleString('id-ID')}{' '}
                                Kecamatan
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {daftarKecamatan.map((k) => (
                                <span
                                    key={k.id}
                                    className="inline-flex items-center rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] leading-snug font-medium text-foreground"
                                >
                                    <EntityLink
                                        kind={ENTITY_KIND.KECAMATAN}
                                        id={k.id}
                                        onClick={onClose}
                                    >
                                        Kec. {cleanKecamatan(k.nama)}
                                    </EntityLink>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* 4. Rincian Produk Dipesan */}
                <div className="flex flex-col rounded-xl border border-border/80 bg-card p-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                            Rincian Produk Dipesan
                        </span>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                            {details.length.toLocaleString('id-ID')} Jenis
                            Produk
                        </span>
                    </div>

                    {details.length === 0 ? (
                        <p className="mt-2 py-4 text-center text-xs text-muted-foreground">
                            Tidak ada rincian produk pada pesanan ini.
                        </p>
                    ) : (
                        <div className="mt-2 divide-y divide-border/60 border-t border-border/60">
                            {details.map((detail) => {
                                const produk = detail.produk_katalog;
                                const jenis = produk?.jenis_produk;
                                const namaProduk =
                                    jenis?.nama_jenis ?? 'Produk Katalog';
                                const kecamatan = produk?.kecamatan;
                                const chapterPasokan = kecamatan?.chapter_pasar;
                                const satuan = isBibitPohon(jenis?.type)
                                    ? 'Batang'
                                    : 'Kg';
                                const subtotal =
                                    Number(detail.jumlah || 0) *
                                    Number(detail.harga_satuan || 0);

                                return (
                                    <div
                                        key={detail.id}
                                        className="flex items-start justify-between gap-3 py-2.5 first:pt-2 last:pb-0.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs leading-snug font-semibold text-foreground">
                                                {jenis ? (
                                                    <EntityLink
                                                        kind={
                                                            ENTITY_KIND.JENIS_PRODUK
                                                        }
                                                        id={jenis.id}
                                                        onClick={onClose}
                                                    >
                                                        {namaProduk}
                                                    </EntityLink>
                                                ) : (
                                                    namaProduk
                                                )}
                                            </p>
                                            <p className="mt-0.5 truncate text-[11px] leading-snug text-muted-foreground">
                                                {kecamatan ? (
                                                    <EntityLink
                                                        kind={
                                                            ENTITY_KIND.KECAMATAN
                                                        }
                                                        id={kecamatan.id}
                                                        onClick={onClose}
                                                    >
                                                        Kec.{' '}
                                                        {cleanKecamatan(
                                                            kecamatan.nama,
                                                        )}
                                                    </EntityLink>
                                                ) : (
                                                    'Lintas Kecamatan'
                                                )}
                                                {chapterPasokan && (
                                                    <>
                                                        {' • '}
                                                        <EntityLink
                                                            kind={
                                                                ENTITY_KIND.CHAPTER
                                                            }
                                                            id={
                                                                chapterPasokan.id
                                                            }
                                                            onClick={onClose}
                                                        >
                                                            {formatNamaChapter(
                                                                chapterPasokan.nama,
                                                            )}
                                                        </EntityLink>
                                                    </>
                                                )}
                                            </p>
                                        </div>

                                        <div className="shrink-0 text-right tabular-nums">
                                            <p className="text-xs leading-snug font-bold text-foreground">
                                                {formatRupiah(subtotal)}
                                            </p>
                                            <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                                                {Number(
                                                    detail.jumlah,
                                                ).toLocaleString('id-ID')}{' '}
                                                {satuan} ×{' '}
                                                {formatRupiah(
                                                    detail.harga_satuan,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </SlideOverDrawer>
    );
}
