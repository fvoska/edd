import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

const isCI = !!process.env['CI'];
const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './e2e' }),
  fullyParallel: true,
  timeout: 30_000,
  retries: isCI ? 1 : 0,
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: isCI
      ? `pnpm exec serve ${workspaceRoot}/dist/apps/web/browser -l 4200 -s`
      : 'npx nx serve web',
    url: 'http://localhost:4200',
    reuseExistingServer: !isCI,
    timeout: 60_000,
    cwd: workspaceRoot,
  },
});
