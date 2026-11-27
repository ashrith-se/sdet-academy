// my-config.ts - a browser matrix: the same tests on three browser engines.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4320' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // 👉 YOUR TURN: the project below is named webkit, but it copies the Chrome settings.
    // Change 'Desktop Chrome' to 'Desktop Safari' (Safari uses the WebKit engine).
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
