// Debug mission: a tag project must select the tests that carry its tag.
import { defineConfig, devices } from '@playwright/test';

export const titles = [
  'login form shows an error @a11y',
  'checkout total is correct',
  'menu can be opened with the keyboard @a11y',
  'logo looks right @visual',
];

export default defineConfig({
  testDir: './tests',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'a11y', use: { ...devices['Desktop Chrome'] }, grep: /@a11y/ },
  ],
});
