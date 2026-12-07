import { Head } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import AppearanceTabs from '@/components/appearance-tabs';

export default function Appearance() {
    return (
        <div className="flex flex-col gap-6">
            <Head title="Tema & Tampilan - ETAPE BMS" />

            <div className="rounded-xl border border-border/80 bg-card p-5 shadow-botanical-sm sm:p-6">
                <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Palette className="size-4" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-foreground sm:text-base">
                            Tema & Tampilan
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Pilih skema warna antarmuka sistem.
                        </p>
                    </div>
                </div>

                <div className="mt-5">
                    <AppearanceTabs />
                </div>
            </div>
        </div>
    );
}
