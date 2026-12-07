import type { Auth } from '@/types/auth';
import type {
    BibitPohon,
    Bidang,
    ChapterPasar,
    JenisProduk,
    KategoriProduk,
    Kecamatan,
    Lahan,
    NotificationItem,
    Penanaman,
    SubBidang,
    User,
} from '@/types/dashboard';

declare module 'react' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

export interface MasterData {
    chapters?: ChapterPasar[];
    kecamatans?: Kecamatan[];
    lahans?: Lahan[];
    jenisProduks?: JenisProduk[];
    kategoriProduks?: KategoriProduk[];
    bidangs?: Bidang[];
    subBidangs?: SubBidang[];
    petanis?: User[];
    admins?: User[];
    penanamans?: Penanaman[];
    bibitPohons?: BibitPohon[];
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            notifications?: NotificationItem[];
            master?: MasterData;
            [key: string]: unknown;
        };
    }
}
