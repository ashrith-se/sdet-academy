// Boss challenge: the suite plan.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'a11y', use: { ...devices['Desktop Chrome'] }, grep: /@a11y/ },
    { name: 'visual', use: { ...devices['Desktop Chrome'] }, grep: /@visual/ },
  ],
});

export const academyRuns: string[] = ['chromium', 'mobile-chrome', 'a11y', 'visual'];
