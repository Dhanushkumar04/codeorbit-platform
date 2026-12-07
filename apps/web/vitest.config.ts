import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@codeorbit/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@codeorbit/ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
    },
  },
});
