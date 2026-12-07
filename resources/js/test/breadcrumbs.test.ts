import { describe, expect, it } from 'vitest';
import { APP_ROUTES } from '@/constants/routes';
import {
    getBreadcrumbsForUrl,
    getBreadcrumbTitleForUrl,
    jumpBreadcrumbHistoryIndex,
    navigateBreadcrumbHistory,
    resolveEntityFilterLabel,
} from '@/lib/breadcrumbs';

describe('resolveEntityFilterLabel & getBreadcrumbTitleForUrl (filter suffix)', () => {
    it('mengembalikan null bila URL tidak memiliki parameter filter entitas', () => {
        expect(resolveEntityFilterLabel('/dashboard/petani')).toBeNull();
    });

    it('mengembalikan "Terfilter" bila id ada di URL namun data entitas tidak ditemukan di props', () => {
        expect(
            resolveEntityFilterLabel('/dashboard/petani?id=unknown-id'),
        ).toBe('Terfilter');

        expect(
            getBreadcrumbTitleForUrl('/dashboard/petani?id=unknown-id'),
        ).toBe('Data Petani Mitra (Terfilter)');
    });

    it('mengembalikan nama entitas bila id cocok dengan item di dalam props', () => {
        const dummyProps = {
            petanis: [
                { id: 'p-01', nama: 'Pak Sukardi' },
                { id: 'p-02', nama: 'Bu Aminah' },
            ],
        };

        expect(
            resolveEntityFilterLabel('/dashboard/petani?id=p-01', dummyProps),
        ).toBe('Pak Sukardi');

        expect(
            getBreadcrumbTitleForUrl('/dashboard/petani?id=p-01', dummyProps),
        ).toBe('Data Petani Mitra (Pak Sukardi)');
    });

    it('mengembalikan nama entitas untuk foreign key filter seperti chapter_pasar_id', () => {
        const dummyProps = {
            chapters: [{ id: 'cp-01', nama_chapter: 'Chapter Banyumas' }],
        };

        expect(
            resolveEntityFilterLabel(
                '/dashboard/kecamatan?chapter_pasar_id=cp-01',
                dummyProps,
            ),
        ).toBe('Chapter Banyumas');

        expect(
            getBreadcrumbTitleForUrl(
                '/dashboard/kecamatan?chapter_pasar_id=cp-01',
                dummyProps,
            ),
        ).toBe('Data Kecamatan (Chapter Banyumas)');
    });
});

describe('getBreadcrumbsForUrl (statis)', () => {
    it('mengembalikan 1 item "Ringkasan" pada root /dashboard', () => {
        const crumbs = getBreadcrumbsForUrl(APP_ROUTES.DASHBOARD);

        expect(crumbs).toEqual([
            { title: 'Ringkasan', href: APP_ROUTES.DASHBOARD },
        ]);
    });

    it('memetakan rute modul dashboard dengan tepat berinduk ke Ringkasan', () => {
        expect(getBreadcrumbsForUrl(APP_ROUTES.DASHBOARD_LAHAN)).toEqual([
            { title: 'Ringkasan', href: APP_ROUTES.DASHBOARD },
            { title: 'Data Lahan', href: APP_ROUTES.DASHBOARD_LAHAN },
        ]);
    });
});

describe('navigateBreadcrumbHistory & jumpBreadcrumbHistoryIndex (history pointer)', () => {
    it('mengembalikan [Ringkasan] dengan currentIndex 0 pada root /dashboard', () => {
        const state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);

        expect(state.items.map((i) => i.title)).toEqual(['Ringkasan']);
        expect(state.currentIndex).toBe(0);
    });

    it('menambahkan langkah secara berurutan dan menyertakan nama entitas terfilter', () => {
        const dummyProps = {
            petanis: [{ id: 'p-01', nama: 'Pak Sukardi' }],
        };

        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, state);
        state = navigateBreadcrumbHistory(
            '/dashboard/petani?id=p-01',
            state,
            dummyProps,
        );

        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Petani Mitra (Pak Sukardi)',
        ]);
        expect(state.currentIndex).toBe(2);
    });

    it('menambahkan langkah baru saat filter id dilepas di halaman yang sama agar user bisa balik ke state terfilter', () => {
        const dummyProps = {
            petanis: [{ id: 'p-01', nama: 'Pak Sukardi' }],
        };

        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        // Masuk dengan filter
        state = navigateBreadcrumbHistory(
            '/dashboard/petani?id=p-01',
            state,
            dummyProps,
        );
        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Petani Mitra (Pak Sukardi)',
        ]);
        expect(state.currentIndex).toBe(1);

        // Pengguna melepas filter (url kembali ke /dashboard/petani tanpa id) -> bertambah langkah baru
        state = navigateBreadcrumbHistory(
            '/dashboard/petani',
            state,
            dummyProps,
        );
        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Petani Mitra (Pak Sukardi)',
            'Data Petani Mitra',
        ]);
        expect(state.currentIndex).toBe(2);

        // User dapat klik balik ke indeks 1 untuk kembali ke state terfilter
        state = jumpBreadcrumbHistoryIndex(1, state);
        expect(state.currentIndex).toBe(1);
        expect(state.items[1].href).toBe('/dashboard/petani?id=p-01');
    });

    it('memperbarui query parameter tanpa menambah langkah bila status filter dan judul sama persis', () => {
        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, state);
        expect(state.items.length).toBe(2);

        // Pergantian query pagination pada halaman Lahan
        state = navigateBreadcrumbHistory('/dashboard/lahan?page=2', state);
        expect(state.items.length).toBe(2);
        expect(state.items[1].href).toBe('/dashboard/lahan?page=2');
    });

    it('mempertahankan item di depan saat user melompat ke belakang (klik balik di breadcrumbs)', () => {
        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, state);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_PETANI, state);

        state = jumpBreadcrumbHistoryIndex(1, state);

        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Petani Mitra',
        ]);
        expect(state.currentIndex).toBe(1);
    });

    it('menimpa item di depan bila user menavigasi ke halaman lain saat berada di posisi lampau', () => {
        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, state);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_PETANI, state);

        state = jumpBreadcrumbHistoryIndex(1, state);

        state = navigateBreadcrumbHistory(
            APP_ROUTES.DASHBOARD_SIKLUS_TANAM,
            state,
        );

        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Siklus Tanam',
        ]);
        expect(state.currentIndex).toBe(2);
    });

    it('mempertahankan item di depan saat user kembali ke root /dashboard', () => {
        let state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_LAHAN, state);
        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD_PETANI, state);

        state = navigateBreadcrumbHistory(APP_ROUTES.DASHBOARD, state);

        expect(state.items.map((i) => i.title)).toEqual([
            'Ringkasan',
            'Data Lahan',
            'Data Petani Mitra',
        ]);
        expect(state.currentIndex).toBe(0);
    });
});
