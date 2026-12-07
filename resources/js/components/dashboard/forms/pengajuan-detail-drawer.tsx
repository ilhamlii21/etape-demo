import { router, usePage } from '@inertiajs/react';
import {
    Check,
    X,
    Loader2,
    User,
    CheckCircle2,
    XCircle,
    Clock,
} from 'lucide-react';
import React, { useState } from 'react';
import EntityLink from '@/components/entity-link';
import { Button } from '@/components/ui/button';
import { ENTITY_KIND } from '@/constants/entity-links';
import { vibrate } from '@/lib/pwa';
import { approve, reject } from '@/routes/pengajuan';
import type { Pengajuan, User as UserType } from '@/types/dashboard';
import { SlideOverDrawer } from '../slide-over-drawer';
import { PengajuanBibitDetail } from './pengajuan/pengajuan-bibit-detail';
import { PengajuanPanenDetail } from './pengajuan/pengajuan-panen-detail';
import { PengajuanPerubahanDetail } from './pengajuan/pengajuan-perubahan-detail';
import { PengajuanTanamDetail } from './pengajuan/pengajuan-tanam-detail';

interface PengajuanDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    pengajuan: Pengajuan | null;
}

/**
 * PengajuanDetailDrawer - Panel detail verifikasi pelaporan panen / laporan tanam / perubahan data (Figma 14:5069).
 */
export function PengajuanDetailDrawer({
    isOpen,
    onClose,
    pengajuan,
}: PengajuanDetailDrawerProps) {
    const page = usePage();
    const authUser = page.props.auth?.user as UserType | undefined;
    const isPetani = authUser?.role === 'petani';

    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!pengajuan) {
        return null;
    }

    const handleApprove = () => {
        setIsSubmitting(true);
        router.post(
            approve.url(pengajuan.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    vibrate([12, 40, 12]);
                    onClose();
                },
                onError: () => setIsSubmitting(false),
            },
        );
    };

    const handleReject = () => {
        setIsSubmitting(true);
        router.post(
            reject.url(pengajuan.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    vibrate(30);
                    onClose();
                },
                onError: () => setIsSubmitting(false),
            },
        );
    };

    const isPending = pengajuan.status === 'diajukan';

    const prefix = isPetani ? 'Rincian' : 'Verifikasi';
    const drawerTitle =
        pengajuan.tipe_pengajuan === 'laporan_panen'
            ? `${prefix} Laporan Panen`
            : pengajuan.tipe_pengajuan === 'laporan_tanam'
              ? `${prefix} Laporan Tanam`
              : pengajuan.tipe_pengajuan === 'laporan_bibit'
                ? `${prefix} Laporan Bibit`
                : `${prefix} Permohonan Koreksi`;

    return (
        <SlideOverDrawer
            isOpen={isOpen}
            onClose={onClose}
            title={drawerTitle}
            subtitle={`Diajukan pada ${pengajuan.created_at || 'Baru saja'}`}
            showBackButton={true}
            footer={
                isPending && !isPetani ? (
                    <>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={handleReject}
                            disabled={isSubmitting}
                            className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                        >
                            {isSubmitting ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <X className="size-3.5" />
                            )}
                            <span>Tolak Pengajuan</span>
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleApprove}
                            disabled={isSubmitting}
                            className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                        >
                            {isSubmitting ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Check className="size-3.5" />
                            )}
                            <span>Setujui & Perbarui</span>
                        </Button>
                    </>
                ) : (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onClose}
                        className="h-8.5 gap-1.5 text-xs font-semibold sm:text-xs"
                    >
                        <X className="size-3.5" />
                        <span>Tutup</span>
                    </Button>
                )
            }
        >
            <div className="flex flex-col gap-4 text-xs">
                {/* Status Badge Banner */}
                <div
                    className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                        pengajuan.status === 'disetujui'
                            ? 'border-status-success-border bg-status-success text-status-success-foreground'
                            : pengajuan.status === 'ditolak'
                              ? 'border-status-danger-border bg-status-danger text-status-danger-foreground'
                              : 'border-status-warning-border bg-status-warning text-status-warning-foreground'
                    }`}
                >
                    {pengajuan.status === 'disetujui' ? (
                        <CheckCircle2 className="size-4.5 shrink-0" />
                    ) : pengajuan.status === 'ditolak' ? (
                        <XCircle className="size-4.5 shrink-0" />
                    ) : (
                        <Clock className="size-4.5 shrink-0" />
                    )}
                    <div>
                        <p className="text-xs font-bold capitalize sm:text-sm">
                            Status: {pengajuan.status}
                        </p>
                        <p className="text-[11px] opacity-85">
                            {pengajuan.status === 'diajukan'
                                ? 'Menunggu peninjauan dan verifikasi admin berwenang'
                                : pengajuan.status === 'disetujui'
                                  ? 'Pengajuan telah disetujui dan data sistem telah disinkronkan'
                                  : 'Pengajuan telah ditolak'}
                        </p>
                    </div>
                </div>

                {/* Verifikator Info (jika sudah diproses) */}
                {pengajuan.status !== 'diajukan' && (
                    <div className="flex flex-col gap-1.5 rounded-xl border border-border/80 bg-muted/30 p-3.5">
                        <h4 className="font-bold text-foreground">
                            Catatan Verifikasi
                        </h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <span className="text-[11px] text-muted-foreground">
                                    Diverifikasi Oleh:
                                </span>
                                <p className="truncate font-semibold text-foreground">
                                    <EntityLink
                                        kind={ENTITY_KIND.ADMIN}
                                        id={pengajuan.disetujui_oleh_user?.id}
                                        nama={
                                            pengajuan.disetujui_oleh_user?.nama
                                        }
                                    >
                                        {pengajuan.disetujui_oleh_user?.nama ||
                                            (typeof pengajuan.disetujuiOleh ===
                                                'object' &&
                                            pengajuan.disetujuiOleh
                                                ? (
                                                      pengajuan.disetujuiOleh as UserType
                                                  ).nama
                                                : null) ||
                                            'Admin Penanggung Jawab'}
                                    </EntityLink>
                                </p>
                            </div>
                            <div>
                                <span className="text-[11px] text-muted-foreground">
                                    Waktu Verifikasi:
                                </span>
                                <p className="truncate font-semibold text-foreground tabular-nums">
                                    {pengajuan.resolved_at || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Profil Pengirim */}
                <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-3.5">
                    <h4 className="flex items-center gap-1.5 font-bold text-foreground">
                        <User className="size-3.5 text-primary" />
                        <span>Informasi Petani</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Nama Petani:
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.PETANI}
                                    id={pengajuan.user?.id}
                                    nama={pengajuan.user?.nama}
                                >
                                    {pengajuan.user?.nama || '-'}
                                </EntityLink>
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Email:
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                {pengajuan.user?.email || '-'}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Kontak:
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                {pengajuan.user?.kontak || '-'}
                            </p>
                        </div>
                        <div>
                            <span className="text-[11px] text-muted-foreground">
                                Chapter:
                            </span>
                            <p className="truncate font-semibold text-foreground">
                                <EntityLink
                                    kind={ENTITY_KIND.CHAPTER}
                                    id={pengajuan.user?.chapter_pasar_id}
                                    nama={pengajuan.user?.chapter_pasar?.nama}
                                >
                                    {pengajuan.user?.chapter_pasar?.nama || '-'}
                                </EntityLink>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Rincian Spesifik per Tipe Pengajuan */}
                {pengajuan.tipe_pengajuan === 'laporan_panen' && (
                    <PengajuanPanenDetail pengajuan={pengajuan} />
                )}
                {pengajuan.tipe_pengajuan === 'laporan_tanam' && (
                    <PengajuanTanamDetail pengajuan={pengajuan} />
                )}
                {pengajuan.tipe_pengajuan === 'laporan_bibit' && (
                    <PengajuanBibitDetail pengajuan={pengajuan} />
                )}
                {pengajuan.tipe_pengajuan === 'perubahan_data' && (
                    <PengajuanPerubahanDetail pengajuan={pengajuan} />
                )}
            </div>
        </SlideOverDrawer>
    );
}

export default PengajuanDetailDrawer;
