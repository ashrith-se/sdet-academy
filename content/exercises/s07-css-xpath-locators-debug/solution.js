import { test, expect } from '@playwright/test';

test('searching for Mug leaves one product', async ({ page }) => {
  await page.goto('/shop.html');
  const box = page.getByLabel('Search products');
  await expect(box).toBeVisible();
  await box.fill('Mug');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#rows tr')).toHaveCount(1);
});
