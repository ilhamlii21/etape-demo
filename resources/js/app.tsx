import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AuthLayout from '@/layouts/auth-layout';
import PublicLayout from '@/layouts/public-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { registerServiceWorker } from '@/lib/pwa';

const appName = import.meta.env.VITE_APP_NAME || 'Etalase Pertanian';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome' ||
                name.startsWith('katalog') ||
                name.startsWith('statistik'):
                return PublicLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('dashboard/') || name === 'dashboard':
                return null; // Menggunakan DashboardLayout tunggal sesuai desain Figma
            case name === 'settings/index':
                return null;
            case name.startsWith('settings/'):
                return SettingsLayout;
            default:
                return null;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#0f6a28',
    },
});

// This will set light / dark mode on load...
initializeTheme();

// Aman-SSR: registerServiceWorker sendiri sudah menjaga `typeof window` dan
// hanya berjalan di build produksi.
registerServiceWorker();
