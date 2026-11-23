import { test, expect } from '@playwright/test';

test('search for Mug with CSS and read the count with XPath', async ({ page }) => {
  await page.goto('/shop.html');
  await page.locator('#search').fill('Mug'); // CSS: the id search
  await page.locator('form[role="search"] button[type="submit"]').click(); // CSS: tag and attributes

  // 👉 YOUR TURN: write an XPath for the paragraph with id "count". Replace TODO.
  const count = page.locator('xpath=//p[@id="TODO"]');
  await expect(count).toHaveText('1 products found');
});
