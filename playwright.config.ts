import { defineConfig, devices } from '@playwright/test'

// Uses the Chrome already on this computer, so there is no browser to download.
const channel = 'chrome'

/** Set by `npm run test:e2e:accounts`, which also starts the Firebase emulator. */
const withAccounts = Boolean(process.env.E2E_ACCOUNTS)
const port = withAccounts ? 5174 : 4173

export default defineConfig({
  testDir: 'e2e',
  testMatch: withAccounts ? 'accounts.spec.ts' : '**/*.spec.ts',
  testIgnore: withAccounts ? [] : 'accounts.spec.ts',
  fullyParallel: true,
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
  },
  projects: withAccounts
    ? [{ name: 'accounts', use: { ...devices['Desktop Chrome'], channel } }]
    : [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
        { name: 'phone', use: { ...devices['Pixel 7'], channel } },
      ],
  webServer: {
    // The journeys run against the built site, the same files visitors get.
    command: withAccounts
      ? 'npm run dev:emulator'
      : `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    // Error reports go to a made-up address, which errors.spec.ts listens to.
    env: { VITE_SENTRY_DSN: 'https://key@errors.example.test/1' },
    reuseExistingServer: false,
    timeout: 90_000,
  },
})
