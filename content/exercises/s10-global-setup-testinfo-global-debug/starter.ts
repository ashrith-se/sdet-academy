import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // 👉 YOUR TURN: this setting does not hold the right kind of value.
  globalSetup: async () => {
    console.log('prepare the practice data');
  },
  globalTeardown: './global-teardown.js',
});
