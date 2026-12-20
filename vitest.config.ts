import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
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
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}'],
  },
});
