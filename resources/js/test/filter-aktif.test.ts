import { describe, expect, it } from 'vitest';
import { penyaringUrlTanpaKontrol } from '@/lib/filter-aktif';

function params(query: string): URLSearchParams {
    return new URLSearchParams(query);
}

describe('penyaringUrlTanpaKontrol', () => {
    it('mengabaikan parameter yang sudah punya kontrol di halaman', () => {
        const hasil = penyaringUrlTanpaKontrol(
            params('search=lahan&tab=Aktif&seksi=bibit&sort=nama_asc&page=2'),
        );

        expect(hasil).toEqual([]);
    });

    it('melaporkan penyaring yang tidak punya kontrol', () => {
        const hasil = penyaringUrlTanpaKontrol(params('kecamatan=k-1'));

        expect(hasil).toEqual([
            {
                kunci: 'kecamatan',
                label: 'Kecamatan',
                nilai: 'k-1',
                nilaiTampil: 'k-1',
            },
        ]);
    });

    it('melewati parameter yang dikendalikan halaman lewat `kecuali`', () => {
        const hasil = penyaringUrlTanpaKontrol(
            params('chapter=c-1&chapter_pasar_id=c-2'),
            ['chapter'],
        );

        expect(hasil.map((s) => s.kunci)).toEqual(['chapter_pasar_id']);
    });

    it('menerjemahkan nilai mentah menjadi nama entitas', () => {
        const hasil = penyaringUrlTanpaKontrol(
            params('kecamatan=k-1'),
            [],
            (kunci) => (kunci === 'kecamatan' ? 'Kec. Ajibarang' : null),
        );

        expect(hasil[0].nilaiTampil).toBe('Kec. Ajibarang');
        expect(hasil[0].nilai).toBe('k-1');
    });

    it('mengabaikan nilai kosong dan nilai bawaan `all`', () => {
        const hasil = penyaringUrlTanpaKontrol(
            params('kecamatan=all&chapter=&status=perlu_review'),
        );

        expect(hasil.map((s) => s.kunci)).toEqual(['status']);
    });
});
