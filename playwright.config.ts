import { defineConfig } from '@playwright/test';

const isCI = !!process.env['CI'];

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 30_000,
  retries: isCI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:4200',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
  webServer: {
    // In CI, serve the already-built production output; locally, use the dev server
    command: isCI
      ? 'pnpm exec serve dist/any-day-now/browser -l 4200 -s'
      : 'pnpm start',
    url: 'http://localhost:4200',
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
});
