import { test, expect } from '@playwright/test';

test('the Like button inside two shadow roots counts clicks', async ({ page }) => {
  await page.goto('/lab-shadow-svg-canvas.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.getByText('Likes: 0')).toBeVisible();

  // 👉 YOUR TURN: this search cannot see inside a shadow root.
  await page.evaluate(() => document.querySelector('like-badge button').click());
  await expect(page.getByText('Likes: 1')).toBeVisible();

  await page.getByRole('button', { name: 'Like', exact: true }).click();
  await expect(page.getByText('Likes: 2')).toBeVisible();
});
