import { test, expect } from '@playwright/test';

test('searching for Mug leaves one product', async ({ page }) => {
  await page.goto('/shop.html');
  // 👉 YOUR TURN: this id is from an older version of the page. Find a locator that works today.
  const box = page.locator('#search-box');
  await expect(box).toBeVisible();
  await box.fill('Mug');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#rows tr')).toHaveCount(1);
});
