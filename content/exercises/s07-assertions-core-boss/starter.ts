import { test, expect } from '@playwright/test';

test('searching for book narrows the list', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByLabel('Search products').fill('book');
  await page.getByRole('button', { name: 'Search' }).click();
  const rows = page.getByRole('table', { name: 'Products table' }).locator('tbody tr');

  // 👉 YOUR TURN: add three strong checks.
  // 1) The count text says: 3 products found
  // 2) The table has 3 rows
  // 3) The page address contains shop.html and the title is Shop
});
