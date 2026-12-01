import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'

const flavor = process.env.VITE_APP_FLAVOR === 'foss' ? 'foss' : 'play'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@flavor': fileURLToPath(new URL(`./src/${flavor}/index.ts`, import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 20_000,
    reporters: ['default'],
  },
})
