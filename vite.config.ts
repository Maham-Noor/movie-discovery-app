import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { devApi } from './server/devApi.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    // Reuses the simulated browser between files, which halves the run time.
    pool: 'vmThreads',
    setupFiles: './src/test/setup.ts',
    include: ['{src,server}/**/*.test.{ts,tsx}'],
    coverage: {
      include: ['{src,server,api}/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'server/devApi.ts', '**/*.test.{ts,tsx}'],
    },
  },
})
