import { test, expect } from '@playwright/test';

test('searching for book narrows the list', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByLabel('Search products').fill('book');
  await page.getByRole('button', { name: 'Search' }).click();
  const rows = page.getByRole('table', { name: 'Products table' }).locator('tbody tr');

  await expect(page.getByTestId('result-count')).toHaveText('3 products found');
  await expect(rows).toHaveCount(3);
  await expect(page).toHaveURL(/shop\.html/);
  await expect(page).toHaveTitle('Shop');
});
