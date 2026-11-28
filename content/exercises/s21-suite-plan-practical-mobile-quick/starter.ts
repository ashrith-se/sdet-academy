// Quick win: a browser matrix with one phone project.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // 👉 YOUR TURN: add a project named mobile-chrome that uses devices['Pixel 7'].
  ],
});
