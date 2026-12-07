import { useCallback, useState } from 'react';

export interface UseDrawerHistoryReturn<T> {
    detailItem: T | null;
    setDetailItem: (item: T | null) => void;
    editingItem: T | null;
    setEditingItem: (item: T | null) => void;
    isCreateOpen: boolean;
    setIsCreateOpen: (open: boolean) => void;
    isFormOpen: boolean;
    openDetail: (item: T) => void;
    openCreate: () => void;
    openEdit: (item: T, fromDetail?: boolean) => void;
    handleBackFromForm: (() => void) | undefined;
    closeForm: () => void;
    closeDetail: () => void;
    closeAll: () => void;
}

/**
 * useDrawerHistory - Hook sentral untuk mengelola tumpukan navigasi drawer (View -> Edit -> Back -> View).
 * Otomatis melacak breadcrumb riwayat saat form edit dibuka dari drawer rincian,
 * sehingga tombol panah kembali (<) pada drawer edit mengembalikan pengguna ke drawer rincian.
 */
export function useDrawerHistory<T>(
    initialDetail: T | null = null,
): UseDrawerHistoryReturn<T> {
    const [detailItem, setDetailItem] = useState<T | null>(initialDetail);
    const [editingItem, setEditingItem] = useState<T | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [previousDetail, setPreviousDetail] = useState<T | null>(null);

    const openDetail = useCallback((item: T) => {
        setPreviousDetail(null);
        setEditingItem(null);
        setIsCreateOpen(false);
        setDetailItem(item);
    }, []);

    const openCreate = useCallback(() => {
        setPreviousDetail(null);
        setDetailItem(null);
        setEditingItem(null);
        setIsCreateOpen(true);
    }, []);

    const openEdit = useCallback((item: T, fromDetail = false) => {
        if (fromDetail) {
            setPreviousDetail(item);
        } else {
            setPreviousDetail(null);
        }

        setDetailItem(null);
        setEditingItem(item);
    }, []);

    const closeForm = useCallback(() => {
        setEditingItem(null);
        setIsCreateOpen(false);
        setPreviousDetail(null);
    }, []);

    const closeDetail = useCallback(() => {
        setDetailItem(null);
        setPreviousDetail(null);
    }, []);

    const closeAll = useCallback(() => {
        setDetailItem(null);
        setEditingItem(null);
        setIsCreateOpen(false);
        setPreviousDetail(null);
    }, []);

    const handleBackFromForm = previousDetail
        ? () => {
              const prev = previousDetail;
              setPreviousDetail(null);
              setEditingItem(null);
              setIsCreateOpen(false);
              setDetailItem(prev);
          }
        : undefined;

    return {
        detailItem,
        setDetailItem,
        editingItem,
        setEditingItem,
        isCreateOpen,
        setIsCreateOpen,
        isFormOpen: isCreateOpen || editingItem !== null,
        openDetail,
        openCreate,
        openEdit,
        handleBackFromForm,
        closeForm,
        closeDetail,
        closeAll,
    };
}
