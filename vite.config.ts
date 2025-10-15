import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/__tests__/setup.ts'],
        restoreMocks: true,
        clearMocks: true,
        mockReset: true,
    },
});
