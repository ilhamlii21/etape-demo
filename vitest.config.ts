import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['resources/js/test/setup.ts'],
        include: ['resources/js/**/*.test.{ts,tsx}'],
        maxWorkers: 2,
        minWorkers: 1,
        coverage: {
            provider: 'v8',
            include: ['resources/js/**/*.{ts,tsx}'],
            exclude: [
                'resources/js/test/**',
                'resources/js/types/**',
                'resources/js/wayfinder/**',
                'resources/js/actions/**',
                'resources/js/routes/**',
                'resources/js/components/ui/**',
            ],
        },
    },
    resolve: {
        alias: {
            '@': resolve(import.meta.dirname, 'resources/js'),
        },
    },
});
