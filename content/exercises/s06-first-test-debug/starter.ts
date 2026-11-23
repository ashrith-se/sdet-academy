import { test, expect } from '@playwright/test';

test.describe('shop page', () => {
  test('the shop page has the right title and heading', async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page).toHaveTitle('Online Shop');
    await expect(page.getByRole('heading', { name: 'Shop', level: 1 })).toBeVisible();
  });

  test('the shop page shows the number of products', async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page.getByTestId('result-count')).toHaveText('24 products found');
  });
});
