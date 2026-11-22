import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PRACTICE_E2E_PORT) || 4391;

export default defineConfig({
  testDir: './e2e',
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npx tsx src/practice-app/index.ts',
    cwd: '../..',
    url: `http://127.0.0.1:${port}/health`,
    env: { PRACTICE_PORT: String(port) },
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
