import { router } from '@inertiajs/react';
import {
    Search,
    LayoutDashboard,
    Trees,
    TreeDeciduous,
    Package,
    Sprout,
    Users,
    FileText,
    Plus,
    X,
    CornerDownLeft,
    Store,
    Shield,
    Settings,
    Sun,
    Moon,
    Loader2,
    Building,
    FileCheck,
    Calendar,
    Clock,
    Sparkles,
    Trash2,
    Edit2,
    Wheat,
    ShoppingBag,
} from 'lucide-react';
import React, {
    useState,
    useEffect,
    useRef,
    useMemo,
    useCallback,
} from 'react';
import type { QuickAddOption } from '@/components/dashboard/quick-add-drawer';
import { APP_ROUTES, USER_ROLES } from '@/constants';
import { useAppearance } from '@/hooks/use-appearance';
import type { User } from '@/types/dashboard';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenQuickAdd?: () => void;
    onOpenDrawer?: (drawer: QuickAddOption) => void;
    user?: User;
}

interface CommandItem {
    id: string;
    title: string;
    subtitle: string;
    category:
        | 'Pencarian Terakhir'
        | 'Menu Navigasi'
        | 'Aksi & Pengaturan'
        | 'Jenis Produk'
        | 'Lahan'
        | 'Siklus Tanam'
        | 'Katalog Produk'
        | 'Petani Mitra'
        | 'Chapter Pasar & Kecamatan'
        | 'Pusat Pelaporan'
        | 'Manajemen Admin'
        | 'Pesanan';
    url?: string;
    action?: () => void;
    icon: React.ComponentType<{ className?: string }>;
    relevance_score?: number;
    match_reason?: string | null;
}

interface StoredRecentItem {
    id: string;
    title: string;
    subtitle: string;
    url: string;
    type: string;
    match_reason?: string | null;
}

interface RemoteSearchResponse {
    query: string;
    suggested_query?: string | null;
    total_matches: number;
    categories: {
        name: string;
        max_score?: number;
        items: {
            id: string;
            title: string;
            subtitle: string;
            category: string;
            url: string;
            type: string;
            relevance_score?: number;
            match_reason?: string | null;
        }[];
    }[];
}

interface GroupedCategory {
    name: string;
    items: {
        item: CommandItem;
        globalIndex: number;
    }[];
}

function getLocalItemScore(item: CommandItem, q: string): number {
    const title = item.title.toLowerCase();
    const subtitle = item.subtitle.toLowerCase();
    const cat = item.category.toLowerCase();

    if (title === q) {
        return 90;
    }

    if (title.startsWith(q)) {
        return 80;
    }

    if (title.includes(q)) {
        return 60;
    }

    // Dukungan pencocokan cerdas kata kunci "edit" / "ubah"
    if (
        (q.includes('ubah') || q.includes('edit')) &&
        (title.startsWith('edit') || title.includes('edit'))
    ) {
        return 75;
    }

    // Dukungan pencocokan cerdas kata kunci "buat" / "tambah"
    if (
        (q.includes('buat') || q.includes('tambah')) &&
        (title.startsWith('tambah') ||
            title.startsWith('catat') ||
            title.startsWith('registrasi') ||
            title.startsWith('ajukan'))
    ) {
        return 75;
    }

    if (subtitle.includes(q)) {
        return 35;
    }

    if (cat.includes(q)) {
        return 25;
    }

    return 0;
}

/**
 * Bersihkan duplikasi kata berurutan pada label badge (misal "Lahan: Lahan Subur" -> "Lahan: Subur")
 */
function cleanBadgeReason(reason?: string | null): string | null {
    if (!reason) {
        return null;
    }

    return reason.replace(/\b(\w+)[:\s]+\1\b/gi, '$1:').trim();
}

const RECENT_SEARCHES_KEY = 'etape_recent_searches_v1';

export function CommandPalette({
    isOpen,
    onClose,
    onOpenQuickAdd,
    onOpenDrawer,
    user,
}: CommandPaletteProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [remoteResults, setRemoteResults] = useState<CommandItem[]>([]);
    const [suggestedQuery, setSuggestedQuery] = useState<string | null>(null);

    // Riwayat pencarian tersimpan di local storage (DESIGN.md Bab 4.C KLM)
    const [recentSearches, setRecentSearches] = useState<StoredRecentItem[]>(
        () => {
            if (typeof window === 'undefined') {
                return [];
            }

            try {
                const raw = localStorage.getItem(RECENT_SEARCHES_KEY);

                return raw ? JSON.parse(raw) : [];
            } catch {
                return [];
            }
        },
    );

    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

    // Auto focus saat dibuka
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => inputRef.current?.focus(), 50);

            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    const handleClose = useCallback(() => {
        setQuery('');
        setSelectedIndex(0);
        setIsLoading(false);
        setRemoteResults([]);
        setSuggestedQuery(null);
        onClose();
    }, [onClose]);

    const saveRecentSearch = useCallback((item: CommandItem) => {
        if (!item.url || item.category === 'Pencarian Terakhir') {
            return;
        }

        const targetUrl = item.url;

        setRecentSearches((prev) => {
            const filtered = prev.filter((p) => p.id !== item.id);
            const updated: StoredRecentItem[] = [
                {
                    id: item.id,
                    title: item.title,
                    subtitle: item.subtitle,
                    url: targetUrl,
                    type: item.category,
                    match_reason: item.match_reason ?? null,
                },
                ...filtered,
            ].slice(0, 4);

            try {
                localStorage.setItem(
                    RECENT_SEARCHES_KEY,
                    JSON.stringify(updated),
                );
            } catch {
                // Abaikan kesalahan storage quota
            }

            return updated;
        });
    }, []);

    const clearRecentSearches = useCallback(() => {
        setRecentSearches([]);

        try {
            localStorage.removeItem(RECENT_SEARCHES_KEY);
        } catch {
            // Abaikan
        }
    }, []);

    const executeItem = useCallback(
        (item: CommandItem) => {
            saveRecentSearch(item);
            handleClose();

            if (item.action) {
                item.action();
            } else if (item.url) {
                router.visit(item.url);
            }
        },
        [handleClose, saveRecentSearch],
    );

    // Kategori ikon pemetaan dinamis untuk hasil pencarian backend
    const getIconForType = useCallback((type: string) => {
        switch (type) {
            case 'jenis':
                return Sprout;
            case 'lahan':
                return Trees;
            case 'siklus':
                return Calendar;
            case 'katalog':
                return Package;
            case 'petani':
                return Users;
            case 'chapter':
                return Store;
            case 'kecamatan':
                return Building;
            case 'pengajuan':
                return FileCheck;
            case 'admin':
                return Shield;
            case 'pesanan':
                return ShoppingBag;
            default:
                return Search;
        }
    }, []);

    // 1. Data Navigasi & Aksi Lokal Instan (0ms render)
    const localItems = useMemo(() => {
        const role = user?.role || USER_ROLES.PETANI;
        const isSuperAdmin = role === USER_ROLES.SUPER_ADMIN;
        const isAdminPusat = role === USER_ROLES.ADMIN_PUSAT;
        const canWilayah = isSuperAdmin || isAdminPusat;
        const canDataProduk = isSuperAdmin || isAdminPusat;
        const canPetani = role !== USER_ROLES.PETANI;
        const canPelaporan = role !== USER_ROLES.PETANI;

        const list: CommandItem[] = [
            {
                id: 'nav-overview',
                title: 'Ringkasan',
                subtitle: 'Ringkasan operasional dan intelijen pasokan',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD,
                icon: LayoutDashboard,
            },
            {
                id: 'nav-siklus',
                title: 'Data Siklus Tanam',
                subtitle: 'Jadwal penanaman dan estimasi panen',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_SIKLUS_TANAM,
                icon: Calendar,
            },
            {
                id: 'nav-bibit-pohon',
                title: 'Data Bibit Pohon',
                subtitle: 'Data stok dan perkembangan bibit pohon',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_BIBIT_POHON,
                icon: TreeDeciduous,
            },
            {
                id: 'nav-hasil-panen',
                title: 'Data Hasil Panen',
                subtitle: 'Pelacakan realisasi hasil panen komoditas',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_HASIL_PANEN,
                icon: Wheat,
            },
        ];

        if (canWilayah) {
            list.push(
                {
                    id: 'nav-chapter',
                    title: 'Data Chapter Pasar',
                    subtitle: 'Daftar titik chapter pasar Banyumas',
                    category: 'Menu Navigasi',
                    url: APP_ROUTES.DASHBOARD_CHAPTER_PASAR,
                    icon: Store,
                },
                {
                    id: 'nav-kecamatan',
                    title: 'Data Kecamatan',
                    subtitle: 'Wilayah kecamatan dan ketersediaan pasokan',
                    category: 'Menu Navigasi',
                    url: APP_ROUTES.DASHBOARD_KECAMATAN,
                    icon: Building,
                },
            );
        }

        if (canWilayah || role === USER_ROLES.ADMIN_CHAPTER) {
            list.push({
                id: 'nav-lahan',
                title: 'Data Lahan',
                subtitle: 'Pemetaan petak lahan pertanian',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_LAHAN,
                icon: Trees,
            });
        }

        if (canDataProduk) {
            list.push({
                id: 'nav-data-jenis',
                title: 'Data Jenis Produk',
                subtitle: 'Klasifikasi jenis produk hasil bumi',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_JENIS_PRODUK,
                icon: Sprout,
            });
        }

        if (canPelaporan) {
            list.push(
                {
                    id: 'nav-katalog',
                    title: 'Produk Katalog',
                    subtitle: 'Kelola pasokan stok etalase publik',
                    category: 'Menu Navigasi',
                    url: APP_ROUTES.DASHBOARD_PRODUK_KATALOG,
                    icon: Package,
                },
                {
                    id: 'nav-pesanan',
                    title: 'Data Pesanan',
                    subtitle: 'Kelola riwayat pemesanan produk katalog',
                    category: 'Menu Navigasi',
                    url: APP_ROUTES.DASHBOARD_PESANAN,
                    icon: ShoppingBag,
                },
            );
        }

        if (canPetani) {
            list.push({
                id: 'nav-petani',
                title: 'Data Petani Mitra',
                subtitle: 'Daftar petani mitra binaan',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_PETANI,
                icon: Users,
            });
        }

        if (canPelaporan) {
            list.push({
                id: 'nav-pelaporan',
                title: 'Pusat Pelaporan',
                subtitle: 'Verifikasi laporan tanam dan panen',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_PELAPORAN,
                icon: FileText,
            });
        }

        if (isSuperAdmin) {
            list.push({
                id: 'nav-admin',
                title: 'Manajemen Admin',
                subtitle: 'Kelola akun administrator',
                category: 'Menu Navigasi',
                url: APP_ROUTES.DASHBOARD_ADMIN,
                icon: Shield,
            });
        }

        list.push({
            id: 'nav-settings',
            title: 'Pengaturan Akun',
            subtitle: 'Profil pengguna dan keamanan',
            category: 'Menu Navigasi',
            url: APP_ROUTES.SETTINGS,
            icon: Settings,
        });

        // Aksi Pintasan Cepat & Form Tambah Spesifik
        if (onOpenQuickAdd) {
            list.push({
                id: 'action-quick-add',
                title: 'Tambah Data Baru',
                subtitle: 'Buka panel pencatatan dan registrasi cepat',
                category: 'Aksi & Pengaturan',
                action: onOpenQuickAdd,
                icon: Plus,
            });
        }

        if (onOpenDrawer) {
            if (canWilayah) {
                list.push(
                    {
                        id: 'action-add-chapter',
                        title: 'Tambah Chapter Pasar',
                        subtitle: 'Buka formulir pencatatan chapter pasar baru',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('chapter'),
                        icon: Store,
                    },
                    {
                        id: 'action-add-kecamatan',
                        title: 'Tambah Data Kecamatan',
                        subtitle:
                            'Buka formulir pencatatan kecamatan binaan baru',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('kecamatan'),
                        icon: Building,
                    },
                );
            }

            if (canWilayah || role === 'admin_chapter') {
                list.push({
                    id: 'action-add-lahan',
                    title: 'Tambah Data Lahan',
                    subtitle: 'Buka formulir pendaftaran petak lahan pertanian',
                    category: 'Aksi & Pengaturan',
                    action: () => onOpenDrawer('lahan'),
                    icon: Trees,
                });
            }

            if (canDataProduk) {
                list.push(
                    {
                        id: 'action-add-jenis',
                        title: 'Tambah Jenis Produk',
                        subtitle: 'Buka formulir klasifikasi jenis produk baru',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('master_jenis'),
                        icon: Sprout,
                    },
                    {
                        id: 'action-add-katalog',
                        title: 'Tambah Stok Katalog',
                        subtitle:
                            'Buka formulir penambahan stok etalase publik',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('katalog'),
                        icon: Package,
                    },
                );
            }

            if (canWilayah || role === 'admin_chapter') {
                list.push({
                    id: 'action-add-siklus',
                    title: 'Catat Siklus Tanam',
                    subtitle:
                        'Buka formulir pencatatan masa tanam jenis produk',
                    category: 'Aksi & Pengaturan',
                    action: () => onOpenDrawer('siklus_tanam'),
                    icon: Calendar,
                });
            }

            if (canPetani) {
                list.push({
                    id: 'action-add-petani',
                    title: 'Registrasi Petani Mitra',
                    subtitle: 'Buka formulir registrasi petani mitra',
                    category: 'Aksi & Pengaturan',
                    action: () => onOpenDrawer('petani'),
                    icon: Users,
                });
            }

            if (isSuperAdmin) {
                list.push({
                    id: 'action-add-admin',
                    title: 'Registrasi Administrator',
                    subtitle: 'Buka formulir pembuatan akun administrator baru',
                    category: 'Aksi & Pengaturan',
                    action: () => onOpenDrawer('admin'),
                    icon: Shield,
                });
            }

            if (role === 'petani') {
                list.push(
                    {
                        id: 'action-add-laporan-tanam',
                        title: 'Ajukan Laporan Tanam',
                        subtitle: 'Buka formulir pelaporan tanam baru',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('laporan_tanam'),
                        icon: Sprout,
                    },
                    {
                        id: 'action-add-laporan-panen',
                        title: 'Ajukan Laporan Panen',
                        subtitle: 'Buka formulir pelaporan panen jenis produk',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('laporan_panen'),
                        icon: FileCheck,
                    },
                    {
                        id: 'action-add-laporan-bibit',
                        title: 'Ajukan Laporan Bibit',
                        subtitle:
                            'Buka formulir pelaporan perkembangan bibit pohon',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('laporan_bibit'),
                        icon: TreeDeciduous,
                    },
                    {
                        id: 'action-add-perubahan-data',
                        title: 'Ajukan Perubahan Data',
                        subtitle: 'Buka formulir permohonan koreksi data',
                        category: 'Aksi & Pengaturan',
                        action: () => onOpenDrawer('perubahan_data'),
                        icon: FileText,
                    },
                );
            }
        }

        // Aksi Ubah Berbasis Modul (Redirect dengan Highlight Tombol Ubah di Tabel)
        if (canWilayah || role === 'admin_chapter') {
            list.push({
                id: 'action-edit-lahan',
                title: 'Ubah Data Lahan',
                subtitle:
                    'Arahkan ke modul lahan untuk memilih data yang akan diedit',
                category: 'Aksi & Pengaturan',
                url: '/dashboard/lahan?focus=ubah',
                icon: Edit2,
            });
        }

        if (canDataProduk) {
            list.push(
                {
                    id: 'action-edit-jenis',
                    title: 'Ubah Data Jenis Produk',
                    subtitle:
                        'Arahkan ke modul jenis produk untuk memilih data yang akan diedit',
                    category: 'Aksi & Pengaturan',
                    url: '/dashboard/jenis-produk?focus=ubah',
                    icon: Edit2,
                },
                {
                    id: 'action-edit-katalog',
                    title: 'Ubah Stok Katalog',
                    subtitle:
                        'Arahkan ke modul katalog untuk memilih stok yang akan diedit',
                    category: 'Aksi & Pengaturan',
                    url: '/dashboard/produk-katalog?focus=ubah',
                    icon: Edit2,
                },
            );
        }

        if (canWilayah || role === 'admin_chapter') {
            list.push({
                id: 'action-edit-siklus',
                title: 'Ubah Data Siklus Tanam',
                subtitle:
                    'Arahkan ke modul siklus tanam untuk memilih data yang akan diedit',
                category: 'Aksi & Pengaturan',
                url: '/dashboard/siklus-tanam?focus=ubah',
                icon: Edit2,
            });
        }

        if (canPetani) {
            list.push({
                id: 'action-edit-petani',
                title: 'Ubah Data Petani Mitra',
                subtitle:
                    'Arahkan ke modul petani mitra untuk memilih data yang akan diedit',
                category: 'Aksi & Pengaturan',
                url: '/dashboard/petani?focus=ubah',
                icon: Edit2,
            });
        }

        if (canWilayah) {
            list.push(
                {
                    id: 'action-edit-chapter',
                    title: 'Ubah Data Chapter Pasar',
                    subtitle:
                        'Arahkan ke modul chapter untuk memilih data yang akan diedit',
                    category: 'Aksi & Pengaturan',
                    url: '/dashboard/chapter-pasar?focus=ubah',
                    icon: Edit2,
                },
                {
                    id: 'action-edit-kecamatan',
                    title: 'Ubah Data Kecamatan',
                    subtitle:
                        'Arahkan ke modul kecamatan untuk memilih data yang akan diedit',
                    category: 'Aksi & Pengaturan',
                    url: '/dashboard/kecamatan?focus=ubah',
                    icon: Edit2,
                },
            );
        }

        if (isSuperAdmin) {
            list.push({
                id: 'action-edit-admin',
                title: 'Ubah Administrator',
                subtitle:
                    'Arahkan ke modul admin untuk memilih akun yang akan diedit',
                category: 'Aksi & Pengaturan',
                url: '/dashboard/admin?focus=ubah',
                icon: Edit2,
            });
        }

        // Aksi Ganti Tema Antarmuka
        list.push({
            id: 'action-toggle-theme',
            title:
                resolvedAppearance === 'dark'
                    ? 'Beralih ke Mode Terang'
                    : 'Beralih ke Mode Gelap',
            subtitle: 'Ubah tema visual antarmuka sistem',
            category: 'Aksi & Pengaturan',
            action: () => {
                updateAppearance(
                    resolvedAppearance === 'dark' ? 'light' : 'dark',
                );
            },
            icon: resolvedAppearance === 'dark' ? Sun : Moon,
        });

        return list;
    }, [
        user,
        onOpenQuickAdd,
        onOpenDrawer,
        resolvedAppearance,
        updateAppearance,
    ]);

    // 2. Live Debounced Search ke Backend (Query >= 2 Karakter)
    useEffect(() => {
        const trimmedQuery = query.trim();

        if (trimmedQuery.length < 2) {
            return;
        }

        const controller = new AbortController();

        const timeoutTimer = setTimeout(() => {
            setIsLoading(true);

            fetch(
                `/dashboard/global-search?q=${encodeURIComponent(trimmedQuery)}`,
                {
                    signal: controller.signal,
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            )
                .then((res) => {
                    if (!res.ok) {
                        throw new Error('Gagal mengambil data pencarian.');
                    }

                    return res.json() as Promise<RemoteSearchResponse>;
                })
                .then((data) => {
                    const mapped: CommandItem[] = [];

                    data.categories.forEach((cat) => {
                        cat.items.forEach((item) => {
                            mapped.push({
                                id: item.id,
                                title: item.title,
                                subtitle: item.subtitle,
                                category:
                                    item.category as CommandItem['category'],
                                url: item.url,
                                icon: getIconForType(item.type),
                                relevance_score: item.relevance_score ?? 50,
                                match_reason: item.match_reason ?? null,
                            });
                        });
                    });

                    setRemoteResults(mapped);
                    setSuggestedQuery(data.suggested_query ?? null);
                    setIsLoading(false);
                })
                .catch((err: unknown) => {
                    if ((err as Error).name !== 'AbortError') {
                        setIsLoading(false);
                    }
                });
        }, 180);

        return () => {
            clearTimeout(timeoutTimer);
            controller.abort();
        };
    }, [query, getIconForType]);

    // 3. Gabungkan Hasil Lokal, Riwayat Terakhir, dan Remote
    const displayedItems = useMemo(() => {
        const q = query.trim().toLowerCase();

        if (!q) {
            const recentMapped: CommandItem[] = recentSearches.map((r) => ({
                id: `recent-${r.id}`,
                title: r.title,
                subtitle: r.subtitle,
                category: 'Pencarian Terakhir' as const,
                url: r.url,
                icon: Clock,
                match_reason: r.match_reason,
            }));

            return [...recentMapped, ...localItems.slice(0, 8)];
        }

        // Skor untuk item lokal
        const scoredLocal: CommandItem[] = [];

        localItems.forEach((item) => {
            const score = getLocalItemScore(item, q);

            if (score > 0) {
                scoredLocal.push({
                    ...item,
                    relevance_score: score,
                });
            }
        });

        // Hanya gunakan remote results jika query cukup panjang
        const activeRemote = q.length >= 2 ? remoteResults : [];
        const combined = [...scoredLocal, ...activeRemote];

        // Urutkan seluruh item berdasarkan skor relevansi tertinggi
        combined.sort(
            (a, b) => (b.relevance_score ?? 0) - (a.relevance_score ?? 0),
        );

        return combined.slice(0, 16);
    }, [query, recentSearches, localItems, remoteResults]);

    // 4. Pengelompokan Hasil per Pilar Kategori dengan Urutan Dinamis Berbasis Relevansi
    const groupedCategories = useMemo(() => {
        const groupMap = new Map<
            string,
            { name: string; maxScore: number; items: CommandItem[] }
        >();

        displayedItems.forEach((item) => {
            const catName = item.category;
            const itemScore = item.relevance_score ?? 0;

            if (!groupMap.has(catName)) {
                groupMap.set(catName, {
                    name: catName,
                    maxScore: itemScore,
                    items: [item],
                });
            } else {
                const group = groupMap.get(catName)!;

                group.items.push(item);

                if (itemScore > group.maxScore) {
                    group.maxScore = itemScore;
                }
            }
        });

        const groups = Array.from(groupMap.values());

        // Jika user sedang mengetik query, urutkan pilar kategori berdasarkan maxScore menurun
        if (query.trim().length > 0) {
            groups.sort((a, b) => b.maxScore - a.maxScore);
        }

        // Hitung globalIndex berurutan melintasi seluruh pilar yang sudah terurut
        let currentIndex = 0;

        const result: GroupedCategory[] = groups.map((g) => ({
            name: g.name,
            items: g.items.map((item) => ({
                item,
                globalIndex: currentIndex++,
            })),
        }));

        return result;
    }, [displayedItems, query]);

    const activeIndex = Math.min(
        selectedIndex,
        Math.max(0, displayedItems.length - 1),
    );

    // Auto scroll ke item yang terpilih via keyboard (Bab 4.C KLM)
    // Cegah pemotongan header pilar & tombol "Bersihkan" saat wrap-around ke atas/bawah
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const container = containerRef.current;

        if (!container) {
            return;
        }

        // Jika wrap-around kembali ke item teratas (indeks 0), gulir kontainer tuntas ke paling atas
        if (activeIndex === 0) {
            container.scrollTop = 0;

            return;
        }

        // Jika wrap-around ke item paling bawah via ArrowUp
        if (activeIndex === displayedItems.length - 1) {
            container.scrollTop = container.scrollHeight;

            return;
        }

        const currentBtn = itemRefs.current.get(activeIndex);

        if (currentBtn) {
            currentBtn.scrollIntoView({ block: 'nearest' });
        }
    }, [activeIndex, displayedItems.length, isOpen]);

    const applySuggestion = useCallback((suggestion: string) => {
        setQuery(suggestion);
        setSelectedIndex(0);
        setSuggestedQuery(null);
        inputRef.current?.focus();
    }, []);

    // 5. Navigasi Keyboard Penuh (ArrowDown, ArrowUp, Enter, Tab, Escape)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) {
                return;
            }

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    prev < displayedItems.length - 1 ? prev + 1 : 0,
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    prev > 0 ? prev - 1 : displayedItems.length - 1,
                );
            } else if (e.key === 'Tab' && suggestedQuery) {
                e.preventDefault();
                applySuggestion(suggestedQuery);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const selected = displayedItems[activeIndex];

                if (selected) {
                    executeItem(selected);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                handleClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        isOpen,
        displayedItems,
        activeIndex,
        suggestedQuery,
        applySuggestion,
        executeItem,
        handleClose,
    ]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24">
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-150"
                onClick={handleClose}
                aria-hidden="true"
            />

            <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-md transition-all duration-150 ease-out">
                {/* Bilah Pencarian Utama */}
                <div className="flex items-center border-b border-border px-3.5 py-3">
                    <Search className="size-4 shrink-0 text-muted-foreground" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedIndex(0);
                            setSuggestedQuery(null);
                        }}
                        placeholder="Cari jenis produk, lahan, petani, navigasi, atau aksi..."
                        className="ml-2.5 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden sm:text-sm"
                    />

                    {isLoading ? (
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                    ) : query ? (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setSelectedIndex(0);
                                setSuggestedQuery(null);
                                inputRef.current?.focus();
                            }}
                            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <X className="size-3.5" />
                        </button>
                    ) : (
                        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            ESC
                        </kbd>
                    )}
                </div>

                {/* Banner Anti-Typo Cerdas (DESIGN.md Bab 3.A & 12) */}
                {suggestedQuery && (
                    <div className="flex items-center justify-between border-b border-border/60 bg-primary/5 px-3.5 py-2 text-xs">
                        <div className="flex items-center gap-1.5">
                            <Sparkles className="size-3.5 text-primary" />
                            <span className="text-muted-foreground">
                                Maksud Anda:{' '}
                                <button
                                    type="button"
                                    onClick={() =>
                                        applySuggestion(suggestedQuery)
                                    }
                                    className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                                >
                                    {suggestedQuery}
                                </button>
                                ?
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => applySuggestion(suggestedQuery)}
                            className="flex items-center gap-1 rounded border border-border/70 bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-muted"
                        >
                            <kbd className="font-mono text-[9px]">TAB</kbd>{' '}
                            Terapkan
                        </button>
                    </div>
                )}

                {/* Container Hasil Pencarian Berpilar Kategori Dinamis */}
                <div
                    ref={containerRef}
                    className="max-h-84 overflow-y-auto p-2"
                >
                    {displayedItems.length === 0 ? (
                        <div className="p-8 text-center text-xs text-muted-foreground">
                            {isLoading ? (
                                <span className="inline-flex items-center gap-2">
                                    <Loader2 className="size-3.5 animate-spin text-primary" />
                                    <span>Mencari di seluruh database...</span>
                                </span>
                            ) : (
                                <span>
                                    Tidak ada hasil untuk &quot;{query}&quot;.
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {groupedCategories.map((group) => (
                                <div key={group.name} className="space-y-1">
                                    {/* Pilar Pemisah Kategori Visual */}
                                    <div className="flex items-center justify-between px-2 py-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-semibold text-muted-foreground">
                                                {group.name}
                                            </span>
                                            <span className="py-0.2 rounded bg-muted/80 px-1.5 text-[9px] font-medium text-muted-foreground tabular-nums">
                                                {group.items.length}
                                            </span>
                                        </div>

                                        {group.name === 'Pencarian Terakhir' ? (
                                            <button
                                                type="button"
                                                onClick={clearRecentSearches}
                                                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground"
                                            >
                                                <Trash2 className="size-3" />
                                                <span>Bersihkan</span>
                                            </button>
                                        ) : (
                                            <div className="ml-3 h-px flex-1 bg-border/60" />
                                        )}
                                    </div>

                                    {/* Daftar Item dalam Pilar */}
                                    <div className="space-y-0.5">
                                        {group.items.map(
                                            ({ item, globalIndex }) => {
                                                const IconComponent = item.icon;
                                                const isSelected =
                                                    globalIndex === activeIndex;
                                                const badgeText =
                                                    cleanBadgeReason(
                                                        item.match_reason,
                                                    );

                                                return (
                                                    <button
                                                        key={item.id}
                                                        ref={(el) => {
                                                            if (el) {
                                                                itemRefs.current.set(
                                                                    globalIndex,
                                                                    el,
                                                                );
                                                            } else {
                                                                itemRefs.current.delete(
                                                                    globalIndex,
                                                                );
                                                            }
                                                        }}
                                                        type="button"
                                                        onClick={() =>
                                                            executeItem(item)
                                                        }
                                                        onMouseEnter={() =>
                                                            setSelectedIndex(
                                                                globalIndex,
                                                            )
                                                        }
                                                        className={`flex w-full scroll-mt-8 items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-100 ${
                                                            isSelected
                                                                ? 'bg-status-success text-status-success-foreground'
                                                                : 'text-foreground hover:bg-muted/60'
                                                        }`}
                                                    >
                                                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                            <div
                                                                className={`flex size-7 shrink-0 items-center justify-center rounded-md ${
                                                                    isSelected
                                                                        ? 'bg-primary text-primary-foreground'
                                                                        : 'bg-muted text-muted-foreground'
                                                                }`}
                                                            >
                                                                <IconComponent className="size-3.5" />
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center gap-2">
                                                                    <p className="truncate text-xs font-semibold">
                                                                        {
                                                                            item.title
                                                                        }
                                                                    </p>

                                                                    {/* Visual Cue Badge untuk Kecocokan Relasi Tersembunyi */}
                                                                    {badgeText && (
                                                                        <span
                                                                            className={`py-0.2 shrink-0 rounded px-1.5 text-[9px] font-medium transition-colors ${
                                                                                isSelected
                                                                                    ? 'bg-primary text-primary-foreground'
                                                                                    : 'border border-primary/20 bg-primary/10 text-primary'
                                                                            }`}
                                                                            title={`Kecocokan relasi: ${badgeText}`}
                                                                        >
                                                                            {
                                                                                badgeText
                                                                            }
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p
                                                                    className={`truncate text-[11px] ${
                                                                        isSelected
                                                                            ? 'text-status-success-foreground/80'
                                                                            : 'text-muted-foreground'
                                                                    }`}
                                                                >
                                                                    {
                                                                        item.subtitle
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex shrink-0 items-center gap-2">
                                                            {isSelected && (
                                                                <CornerDownLeft className="size-3.5 text-primary" />
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            },
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Keterangan Tombol Pintas */}
                <div className="flex items-center justify-between border-t border-border/80 bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-border bg-card px-1 text-[10px]">
                                ↑
                            </kbd>
                            <kbd className="rounded border border-border bg-card px-1 text-[10px]">
                                ↓
                            </kbd>{' '}
                            Pilih
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-border bg-card px-1 text-[10px]">
                                ↵
                            </kbd>{' '}
                            Buka
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="rounded border border-border bg-card px-1 text-[10px]">
                                ESC
                            </kbd>{' '}
                            Tutup
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CommandPalette;
