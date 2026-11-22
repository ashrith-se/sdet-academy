import { defineConfig } from '@playwright/test';

// Academy end-to-end: real UI -> real API -> real Playwright run -> real SQLite.
// Uses its own ports and a throwaway database so learner progress is never touched.
const PORT = 4411;
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 240_000,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: {
    command: 'node tests/e2e/prepare.mjs && npx tsx src/server/index.ts --serve-web',
    url: `http://127.0.0.1:${PORT}/api/health`,
    cwd: process.cwd(), // run from the repo root (default would be the config's folder)
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ACADEMY_PORT: String(PORT),
      ACADEMY_PRACTICE_PORT: '4421',
      ACADEMY_DATA_FILE: '.runtime/e2e/academy.db',
    },
  },
});
