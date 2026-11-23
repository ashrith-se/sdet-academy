import { test, expect } from '@playwright/test';
import { doubleInPage } from './double-in-page.js';

test('7 doubled in the page is 14', async ({ page }) => {
  expect(await doubleInPage(page, 7), 'Expected 14. The browser code needs n passed as a second value: evaluate((x) => x * 2, n).').toBe(14);
});

test('21 doubled in the page is 42', async ({ page }) => {
  expect(await doubleInPage(page, 21), 'Expected 42. Pass n into evaluate as an argument.').toBe(42);
});
