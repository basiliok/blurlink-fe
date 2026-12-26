import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 5173,
        strictPort: true,
    },
    // Agrega redirect.html al build: es la página a la que vuelve el usuario desde Entra ID.
    build: {
        rolldownOptions: {
            input: {
                main: resolve(import.meta.dirname, 'index.html'),
                redirect: resolve(import.meta.dirname, 'redirect.html'),
            },
        },
    },
    test: {
        setupFiles: ['./src/setupTests.ts'],
    },
});
