import { PackageOpen, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface KatalogEmptyProps {
    /** Penyaring atau pencarian sedang aktif, jadi hasil kosong adalah akibatnya. */
    adaSaring: boolean;
    onBatalSaring: () => void;
}

/**
 * Keadaan kosong katalog. Teksnya mengikuti KAMUS_KOSAKATA.md Bab 10.2:
 * `Tidak ada` untuk hasil penyaringan kosong dan `Belum ada` untuk data yang
 * memang belum pernah diisi.
 */
export function KatalogEmpty({ adaSaring, onBatalSaring }: KatalogEmptyProps) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/50 px-6 py-14 text-center">
            {adaSaring ? (
                <SearchX className="size-8 text-muted-foreground/60" />
            ) : (
                <PackageOpen className="size-8 text-muted-foreground/60" />
            )}

            <p className="mt-3 text-sm font-semibold text-foreground">
                {adaSaring
                    ? 'Tidak ada data sesuai pencarian.'
                    : 'Belum ada produk katalog terdaftar.'}
            </p>

            <p className="mt-1 max-w-md text-xs text-muted-foreground">
                {adaSaring
                    ? 'Longgarkan penyaring atau kata kunci untuk melihat produk lain.'
                    : 'Ketersediaan pasokan chapter pasar akan tampil di sini setelah produk katalog ditambahkan.'}
            </p>

            {adaSaring && (
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onBatalSaring}
                    className="mt-4"
                >
                    Batal Saring
                </Button>
            )}
        </div>
    );
}

export default KatalogEmpty;
