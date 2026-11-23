// phone-options.js - the settings for a visitor on a phone who likes dark mode.
// Playwright has a list of ready-made devices. A device is a bundle of settings:
// screen size, touch, a browser name text and more.
import { devices } from '@playwright/test';

export const contextOptions = {
  // 👉 YOUR TURN: this is a desktop computer. Change the device to a phone: 'Pixel 7'.
  ...devices['Desktop Chrome'],

  // Fix the colour scheme too. The visitor wants dark mode: 'dark'.
  colorScheme: 'light',
};
