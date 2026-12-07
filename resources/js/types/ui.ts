import type { ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types/navigation';

export type AppLayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
};

export type AppVariant = 'header' | 'sidebar';

/**
 * Kendali tabel yang hidup di URL, siap disebar ke `DataTable`.
 *
 * `focusId` adalah id baris yang harus disorot dan digulir ke tampilan; ia
 * berasal dari parameter `id` (kamus bab 16).
 */
export type TableControlParams = {
    page?: number;
    onPageChange: (page: number) => void;
    focusId?: string | null;
};

export type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};

export type AuthLayoutProps = {
    children?: ReactNode;
    name?: string;
    title?: string;
    description?: string;
};
