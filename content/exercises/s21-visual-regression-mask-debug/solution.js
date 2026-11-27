// visual.spec.js - a picture of the page should not change when nothing changed.
// The Visual lab page has a live counter (data-testid "dynamic-region") that goes up every second.
import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 800, height: 600 } });

test('two pictures of the same page are equal', async ({ page }) => {
  await page.goto('/lab/visual.html');
  const region = page.getByTestId('dynamic-region');

  // 👉 YOUR TURN: both pictures include the live counter, so they are never equal.
  // Hide the counter in BOTH pictures: add  mask: [region]  inside the braces of both page.screenshot calls.
  const first = await page.screenshot({ animations: 'disabled', mask: [region] });

  // Time passes. In real life this is "a day later". Here we wait until the counter has changed.
  const before = await region.innerText();
  await expect(region, 'The counter should go up by itself after about a second.').not.toHaveText(before);

  const second = await page.screenshot({ animations: 'disabled', mask: [region] });

  expect(second.equals(first), 'The two pictures differ. Is something that changes by itself (the counter) still visible? Mask it in both pictures.').toBe(true);
});
