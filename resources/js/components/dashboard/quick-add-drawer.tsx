import { usePage } from '@inertiajs/react';
import {
    MapPin,
    Building2,
    Trees,
    TreeDeciduous,
    Package,
    Sprout,
    UserPlus,
    ShieldCheck,
    ChevronRight,
    ClipboardCheck,
    CalendarPlus,
    FileEdit,
    Users,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { SlideOverDrawer } from './slide-over-drawer';

export type QuickAddOption =
    | 'chapter'
    | 'kecamatan'
    | 'lahan'
    | 'master_jenis'
    | 'katalog'
    | 'siklus_tanam'
    | 'petani'
    | 'admin'
    | 'laporan_panen'
    | 'laporan_tanam'
    | 'laporan_bibit'
    | 'perubahan_data';

interface QuickAddDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectOption: (option: QuickAddOption) => void;
    userRole?: string;
}

interface QuickOptionItem {
    id: QuickAddOption;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    allowedRoles: (
        'super_admin' | 'admin_pusat' | 'admin_chapter' | 'petani'
    )[];
}

interface QuickGroup {
    id: string;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    items: QuickOptionItem[];
}

const QUICK_GROUPS: QuickGroup[] = [
    {
        id: 'wilayah',
        title: 'Wilayah & Lahan',
        icon: MapPin,
        items: [
            {
                id: 'chapter',
                title: 'Tambah Chapter Pasar',
                description: 'Daftarkan titik chapter pasar baru.',
                icon: MapPin,
                allowedRoles: ['super_admin', 'admin_pusat'],
            },
            {
                id: 'kecamatan',
                title: 'Tambah Kecamatan',
                description: 'Petakan kecamatan di bawah chapter pasar.',
                icon: Building2,
                allowedRoles: ['super_admin', 'admin_pusat'],
            },
            {
                id: 'lahan',
                title: 'Tambah Lahan',
                description: 'Daftarkan petak lahan pertanian petani mitra.',
                icon: Trees,
                allowedRoles: ['super_admin', 'admin_pusat'],
            },
        ],
    },
    {
        id: 'agrikultur',
        title: 'Jenis Produk & Siklus Tanam',
        icon: Sprout,
        items: [
            {
                id: 'master_jenis',
                title: 'Tambah Jenis Produk',
                description: 'Tambahkan jenis produk baru dan durasi panen.',
                icon: Package,
                allowedRoles: ['super_admin', 'admin_pusat'],
            },
            {
                id: 'katalog',
                title: 'Tambah Produk Katalog',
                description: 'Daftarkan stok jenis produk ke etalase publik.',
                icon: Package,
                allowedRoles: ['super_admin', 'admin_pusat'],
            },
            {
                id: 'siklus_tanam',
                title: 'Tambah Siklus Tanam',
                description: 'Input tanggal tanam dan estimasi panen di lahan.',
                icon: Sprout,
                allowedRoles: [
                    'super_admin',
                    'admin_pusat',
                    'admin_chapter',
                    'petani',
                ],
            },
        ],
    },
    {
        id: 'pengguna',
        title: 'Akun Pengguna',
        icon: Users,
        items: [
            {
                id: 'petani',
                title: 'Tambah Petani Mitra',
                description: 'Registrasi akun petani mitra baru ke sistem.',
                icon: UserPlus,
                allowedRoles: ['super_admin', 'admin_pusat', 'admin_chapter'],
            },
            {
                id: 'admin',
                title: 'Tambah Akun Admin',
                description: 'Tambahkan akun admin pusat atau admin chapter.',
                icon: ShieldCheck,
                allowedRoles: ['super_admin'],
            },
        ],
    },
    {
        id: 'pelaporan',
        title: 'Pelaporan & Pengajuan Petani',
        icon: ClipboardCheck,
        items: [
            {
                id: 'laporan_tanam',
                title: 'Pengajuan Laporan Tanam',
                description: 'Kirim dokumentasi awal masa penanaman.',
                icon: CalendarPlus,
                allowedRoles: ['petani'],
            },
            {
                id: 'laporan_panen',
                title: 'Pengajuan Laporan Panen',
                description:
                    'Laporkan realisasi hasil panen untuk diverifikasi.',
                icon: ClipboardCheck,
                allowedRoles: ['petani'],
            },
            {
                id: 'laporan_bibit',
                title: 'Pengajuan Laporan Bibit',
                description:
                    'Laporkan perkembangan tinggi bibit pohon untuk diverifikasi.',
                icon: TreeDeciduous,
                allowedRoles: ['petani'],
            },
            {
                id: 'perubahan_data',
                title: 'Pengajuan Perubahan Data',
                description: 'Ajukan permohonan koreksi data tanaman.',
                icon: FileEdit,
                allowedRoles: ['petani'],
            },
        ],
    },
];

/**
 * QuickAddDrawer - Panel pilihan aksi cepat registrasi data terstruktur (Bab 2 & 4 DESIGN.md).
 * Mengelompokkan aksi berdasarkan domain untuk meminimalkan beban kognitif pengguna.
 */
export function QuickAddDrawer({
    isOpen,
    onClose,
    onSelectOption,
    userRole: propRole,
}: QuickAddDrawerProps) {
    const page = usePage();
    const authUser = page.props.auth.user;
    const role = (propRole || authUser?.role || 'super_admin') as
        'super_admin' | 'admin_pusat' | 'admin_chapter' | 'petani';

    const visibleGroups = useMemo(() => {
        return QUICK_GROUPS.map((group) => {
            const filteredItems = group.items.filter((item) =>
                item.allowedRoles.includes(role),
            );

            return {
                ...group,
                items: filteredItems,
            };
        }).filter((group) => group.items.length > 0);
    }, [role]);

    return (
        <SlideOverDrawer isOpen={isOpen} onClose={onClose} title="Tambah Data">
            <div className="flex flex-col gap-3.5 text-xs">
                {visibleGroups.map((group) => {
                    const GroupIcon = group.icon;

                    return (
                        <div
                            key={group.id}
                            className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-botanical-sm"
                        >
                            {/* Bilah Header Domain Menyatu */}
                            <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-3.5 py-2">
                                <GroupIcon className="size-3.5 text-primary" />
                                <span className="text-[11px] font-bold text-foreground">
                                    {group.title}
                                </span>
                            </div>

                            {/* Daftar Aksi Terkoneksi dengan Hairline Divider */}
                            <div className="divide-y divide-border/60">
                                {group.items.map((item) => {
                                    const ItemIcon = item.icon;

                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => {
                                                onClose();
                                                onSelectOption(item.id);
                                            }}
                                            className="group flex w-full items-center justify-between p-3 text-left transition-colors duration-150 hover:bg-muted/40"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-transform duration-150 group-hover:scale-105 group-hover:bg-muted/80 group-hover:text-foreground">
                                                    <ItemIcon className="size-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="truncate text-xs font-bold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                                                        {item.title}
                                                    </h3>
                                                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <ChevronRight className="ml-2 size-4 shrink-0 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </SlideOverDrawer>
    );
}

export default QuickAddDrawer;
