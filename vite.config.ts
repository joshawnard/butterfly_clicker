/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the build from /butterfly_clicker/.
  base: command === 'build' || isPreview ? '/butterfly_clicker/' : '/',
  plugins: [react()],
  server: { port: 3000 },
  preview: { port: 3000 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/tests/**',
        'src/index.tsx',
        'src/**/*.d.ts',
      ],
      thresholds: {
        lines: 70,
        'src/game/**': { lines: 90 },
      },
    },
  },
}));
