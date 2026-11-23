import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4320' },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.[jt]s/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    // 👉 YOUR TURN: add the project named 'mobile' here. It uses devices['Pixel 7'] and depends on 'setup'.
  ],
});
