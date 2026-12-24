import { defineConfig } from 'vitest/config'

/** Separate from the other tests, because these need Firebase's emulator. */
export default defineConfig({
  test: { include: ['rules/**/*.test.ts'], testTimeout: 20_000, hookTimeout: 20_000 },
})
