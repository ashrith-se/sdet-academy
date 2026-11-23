import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // 👉 YOUR TURN: the time limit for one test, in milliseconds. Make it 30000.
  timeout: 1000,
  expect: { timeout: 5000 },
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4320',
    headless: true,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
