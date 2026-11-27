// my-config.js - the settings for screenshot checks (toHaveScreenshot).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Always use the same screen size for pictures. A different size is a different picture.
  use: { ...devices['Desktop Chrome'], viewport: { width: 800, height: 600 } },
  expect: {
    toHaveScreenshot: {
      // 👉 YOUR TURN: right now ZERO different pixels are allowed. That is too strict for a real project.
      // Allow up to 50 different pixels: change 0 to 50.
      maxDiffPixels: 50,
      // Stop CSS animations, so a moving thing cannot change the picture.
      animations: 'disabled',
    },
  },
});
