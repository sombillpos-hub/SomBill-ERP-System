import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, './shared'),
      '@website': path.resolve(__dirname, './src/features/website'),
      '@super-admin': path.resolve(__dirname, './src/features/super-admin'),
      '@manager': path.resolve(__dirname, './src/features/manager'),
      '@cashier': path.resolve(__dirname, './src/features/cashier'),
      '@accountant': path.resolve(__dirname, './src/features/accountant'),
      '@inventory': path.resolve(__dirname, './src/features/inventory-manager'),
      '@sales': path.resolve(__dirname, './src/features/sales-person'),
      '@onboarding': path.resolve(__dirname, './src/features/onboarding'),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router', 'react-router-dom'],
          'vendor-motion': ['framer-motion', 'lenis'],
          'vendor-charts': ['recharts'],
          'vendor-table': ['@tanstack/react-table', '@tanstack/react-query'],
        },
      },
    },
  },
});
