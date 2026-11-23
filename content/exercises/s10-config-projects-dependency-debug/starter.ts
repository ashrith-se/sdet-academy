import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4320' },
  projects: [
    // 👉 YOUR TURN: this project must run first. Something about it is wrong.
    { name: 'setups', testMatch: /.*\.setup\.[jt]s/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
