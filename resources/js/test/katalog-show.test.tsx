import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TEKS_TANPA_PENANAMAN_AKTIF } from '@/lib/katalog';
import KatalogShow from '@/pages/katalog/show';
import type { ProdukKatalog } from '@/types/dashboard';

vi.mock('@inertiajs/react', async () => {
    const actual = await vi.importActual('@inertiajs/react');

    return {
        ...actual,
        Head: ({ title }: { title: string }) => <title>{title}</title>,
        Link: ({
            children,
            href,
            className,
        }: {
            children: ReactNode;
            href: string;
            className?: string;
            prefetch?: unknown;
        }) => (
            <a href={href} className={className}>
                {children}
            </a>
        ),
    };
});

function buatProduk(
    override: Partial<ProdukKatalog> = {},
    tipe: 'tanaman' | 'bibit_pohon' = 'tanaman',
): ProdukKatalog {
    return {
        id: 'prod-1',
        jenis_id: 'jenis-1',
        kecamatan_id: 'kec-1',
        stok: 500,
        harga: 0,
        kecamatan: {
            id: 'kec-1',
            chapter_pasar_id: 'chap-1',
            nama: 'Kecamatan Ajibarang',
            chapter_pasar: {
                id: 'chap-1',
                nama: 'Chapter Ajibarang',
            },
        },
        jenis_produk:
            tipe === 'bibit_pohon'
                ? {
                      id: 'jenis-1',
                      kategori_produk_id: 'kat-1',
                      nama_jenis: 'Bibit Durian Bawor',
                      type: 'bibit_pohon',
                      metode_perbanyakan: 'okulasi',
                      kategori_produk: {
                          id: 'kat-1',
                          nama_kategori: 'Buah Tahunan',
                          sub_bidang: {
                              id: 'sb-1',
                              bidang_id: 'b-1',
                              nama_sub_bidang: 'Perkebunan',
                              bidang: {
                                  id: 'b-1',
                                  nama_bidang: 'Pertanian',
                              },
                          },
                      },
                  }
                : {
                      id: 'jenis-1',
                      kategori_produk_id: 'kat-1',
                      nama_jenis: 'Jagung Manis',
                      type: 'tanaman',
                      durasi_panen_hari: 100,
                      kategori_produk: {
                          id: 'kat-1',
                          nama_kategori: 'Biji-bijian',
                          sub_bidang: {
                              id: 'sb-1',
                              bidang_id: 'b-1',
                              nama_sub_bidang: 'Tanaman Pangan',
                              bidang: {
                                  id: 'b-1',
                                  nama_bidang: 'Pertanian',
                              },
                          },
                      },
                  },
        ...override,
    };
}

describe('Halaman Detail Produk Katalog (KatalogShow)', () => {
    it('menampilkan Panen Terdekat beserta hitung mundur dan menghilangkan Durasi Panen statis', () => {
        render(
            <KatalogShow
                produk={buatProduk()}
                panenTerdekat={{ tanggal: '2026-12-03', sisa_hari: 7 }}
            />,
        );

        expect(screen.getAllByText('Panen Terdekat')).toHaveLength(2);
        expect(screen.getAllByText('3 Des 2026')).toHaveLength(2);
        expect(screen.getByText('H-7')).toBeInTheDocument();
        expect(screen.queryByText('Durasi Panen')).not.toBeInTheDocument();
        expect(screen.queryByText('H-100')).not.toBeInTheDocument();
    });

    it('menampilkan subjudul Hari Ini ketika sisa_hari bernilai 0', () => {
        render(
            <KatalogShow
                produk={buatProduk()}
                panenTerdekat={{ tanggal: '2026-11-26', sisa_hari: 0 }}
            />,
        );

        expect(screen.getAllByText('26 Nov 2026')).toHaveLength(2);
        expect(screen.getByText('Hari Ini')).toBeInTheDocument();
    });

    it('menampilkan pesan baku ketika tidak ada penanaman aktif', () => {
        render(<KatalogShow produk={buatProduk()} panenTerdekat={null} />);

        expect(screen.getAllByText(TEKS_TANPA_PENANAMAN_AKTIF)).toHaveLength(2);
        expect(screen.queryByText('Durasi Panen')).not.toBeInTheDocument();
    });

    it('mempertahankan Metode Perbanyakan untuk Jenis Bibit Pohon', () => {
        render(
            <KatalogShow
                produk={buatProduk({}, 'bibit_pohon')}
                panenTerdekat={null}
            />,
        );

        expect(screen.getAllByText('Metode Perbanyakan')).toHaveLength(2);
        expect(screen.getAllByText('Okulasi')).toHaveLength(2);
        expect(screen.queryByText('Panen Terdekat')).not.toBeInTheDocument();
    });

    it('menampilkan seksi Produk Sama dari Daerah Lain setelah Rincian Jenis Produk dan sebelum Jenis Produk Lain', () => {
        const produkDaerahLain = [
            buatProduk({
                id: 'prod-lain-1',
                stok: 850,
                kecamatan_id: 'kec-2',
                kecamatan: {
                    id: 'kec-2',
                    chapter_pasar_id: 'chap-2',
                    nama: 'Kecamatan Sumpiuh',
                    chapter_pasar: {
                        id: 'chap-2',
                        nama: 'Chapter Banyumas Selatan',
                    },
                },
            }),
        ];

        const terkait = [
            buatProduk({
                id: 'prod-terkait-1',
                jenis_id: 'jenis-2',
                stok: 300,
                jenis_produk: {
                    id: 'jenis-2',
                    kategori_produk_id: 'kat-1',
                    nama_jenis: 'Jagung Ketan',
                    type: 'tanaman',
                    durasi_panen_hari: 80,
                    kategori_produk: {
                        id: 'kat-1',
                        nama_kategori: 'Biji-bijian',
                    },
                },
            }),
        ];

        render(
            <KatalogShow
                produk={buatProduk()}
                panenTerdekat={{ tanggal: '2026-12-03', sisa_hari: 7 }}
                produkDaerahLain={produkDaerahLain}
                terkait={terkait}
            />,
        );

        const headingRincian = screen.getByRole('heading', {
            name: 'Rincian Jenis Produk',
        });
        const headingDaerahLain = screen.getByRole('heading', {
            name: 'Produk Sama dari Daerah Lain',
        });
        const headingTerkait = screen.getByRole('heading', {
            name: 'Jenis Produk Lain',
        });

        expect(
            headingRincian.compareDocumentPosition(headingDaerahLain) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            headingDaerahLain.compareDocumentPosition(headingTerkait) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        expect(
            screen.getByText('Sumpiuh • Chapter Banyumas Selatan'),
        ).toBeInTheDocument();
        expect(screen.getByText('850 Kg')).toBeInTheDocument();

        const tautanDaerahLain = screen
            .getAllByRole('link')
            .find((el) => el.getAttribute('href') === '/katalog/prod-lain-1');

        expect(tautanDaerahLain).toBeDefined();
    });

    it('tidak merender seksi Produk Sama dari Daerah Lain ketika datanya kosong', () => {
        render(
            <KatalogShow
                produk={buatProduk()}
                panenTerdekat={null}
                produkDaerahLain={[]}
            />,
        );

        expect(
            screen.queryByRole('heading', {
                name: 'Produk Sama dari Daerah Lain',
            }),
        ).not.toBeInTheDocument();
    });
});
