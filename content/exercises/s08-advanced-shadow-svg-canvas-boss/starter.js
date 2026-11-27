import { test, expect } from '@playwright/test';

test('an SVG bar and a canvas region both report a click', async ({ page }) => {
  await page.goto('/lab-shadow-svg-canvas.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  // SVG: every bar is a real element, so a locator can find it.
  await expect(page.locator('#sales-chart rect[data-day]')).toHaveCount(5);
  await page.getByRole('button', { name: 'Thu: 9 sales' }).click();
  await expect(page.getByTestId('chart-status')).toHaveText('Selected bar: Thu (9 sales)');

  // Canvas: the drawing is NOT in the page. Click a position, then read the text the page wrote.
  const canvas = page.getByLabel('Colour canvas with three regions');
  // 👉 YOUR TURN (boss): write 1 line here. Click the canvas at x 20, y 75.
  await expect(page.getByTestId('canvas-status')).toHaveText('Clicked at x=20, y=75 in the Red region');
});
