import { FileText } from 'lucide-react';
import React from 'react';
import type { Pengajuan } from '@/types/dashboard';

interface PengajuanPerubahanDetailProps {
    pengajuan: Pengajuan;
}

export function PengajuanPerubahanDetail({
    pengajuan,
}: PengajuanPerubahanDetailProps) {
    const perubahan = pengajuan.perubahan_data;

    if (!perubahan) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4">
            <h4 className="flex items-center gap-2 font-bold text-foreground">
                <FileText className="size-4 text-primary" />
                Perbandingan Data
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-status-danger-border bg-status-danger p-3">
                    <span className="mb-1 block font-semibold text-status-danger-foreground">
                        Data Lama:
                    </span>
                    <pre className="font-mono text-[11px] whitespace-pre-wrap text-status-danger-foreground/90">
                        {JSON.stringify(perubahan.data_lama, null, 2)}
                    </pre>
                </div>
                <div className="rounded-lg border border-status-success-border bg-status-success p-3">
                    <span className="mb-1 block font-semibold text-status-success-foreground">
                        Data Baru:
                    </span>
                    <pre className="font-mono text-[11px] whitespace-pre-wrap text-status-success-foreground/90">
                        {JSON.stringify(perubahan.data_baru, null, 2)}
                    </pre>
                </div>
            </div>
        </div>
    );
}
