import { Sun, Moon, Monitor, Check } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const options: {
        value: Appearance;
        title: string;
        icon: typeof Sun;
        previewBg: string;
        previewCard: string;
    }[] = [
        {
            value: 'light',
            title: 'Mode Terang',
            icon: Sun,
            previewBg: 'bg-[#f6fbf1]',
            previewCard: 'border-border/80 bg-white',
        },
        {
            value: 'dark',
            title: 'Mode Gelap',
            icon: Moon,
            previewBg: 'bg-[#0b0f0c]',
            previewCard: 'border-[rgba(255,255,255,0.08)] bg-[#151d17]',
        },
        {
            value: 'system',
            title: 'Sistem Otomatis',
            icon: Monitor,
            previewBg: 'bg-gradient-to-br from-[#f6fbf1] to-[#0b0f0c]',
            previewCard: 'border-border/80 bg-card',
        },
    ];

    return (
        <div
            className={cn('grid grid-cols-1 gap-3 sm:grid-cols-3', className)}
            {...props}
        >
            {options.map((opt) => {
                const Icon = opt.icon;
                const isSelected = appearance === opt.value;

                return (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateAppearance(opt.value)}
                        className={cn(
                            'group relative flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150 select-none',
                            isSelected
                                ? 'border-primary bg-primary/5 shadow-botanical-sm ring-1 ring-primary/30'
                                : 'border-border/80 bg-card hover:border-border hover:bg-muted/30',
                        )}
                    >
                        {/* Mini Visual Preview Window */}
                        <div
                            className={cn(
                                'mb-3 flex h-16 w-full flex-col justify-between overflow-hidden rounded-lg border p-2 shadow-xs transition-transform duration-150 group-hover:scale-[1.02]',
                                opt.previewBg,
                                opt.previewCard,
                            )}
                        >
                            <div className="flex items-center gap-1.5">
                                <div className="size-2 rounded-full bg-primary/70" />
                                <div className="h-1.5 w-10 rounded-full bg-muted-foreground/30" />
                            </div>
                            <div className="flex items-end gap-1.5">
                                <div className="h-5 w-5 rounded bg-primary/20" />
                                <div className="flex flex-1 flex-col gap-1">
                                    <div className="h-1.5 w-full rounded bg-muted-foreground/20" />
                                    <div className="h-1.5 w-3/4 rounded bg-muted-foreground/15" />
                                </div>
                            </div>
                        </div>

                        {/* Title & Badge */}
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <div
                                    className={cn(
                                        'flex size-6 items-center justify-center rounded-md',
                                        isSelected
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted text-muted-foreground',
                                    )}
                                >
                                    <Icon className="size-3.5" />
                                </div>
                                <h3 className="text-xs font-bold text-foreground">
                                    {opt.title}
                                </h3>
                            </div>

                            {isSelected && (
                                <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <Check className="size-2.5 stroke-[3]" />
                                </span>
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
