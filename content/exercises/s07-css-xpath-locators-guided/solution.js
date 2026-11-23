import { test, expect } from '@playwright/test';

test('search for Mug with CSS and read the count with XPath', async ({ page }) => {
  await page.goto('/shop.html');
  await page.locator('#search').fill('Mug');
  await page.locator('form[role="search"] button[type="submit"]').click();

  const count = page.locator('xpath=//p[@id="count"]');
  await expect(count).toHaveText('1 products found');
});
