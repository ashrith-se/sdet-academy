import { test, expect } from '@playwright/test';

test.describe('practice app pages', () => {
  test('home page has the right title and heading', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Practice App');
    await expect(page.getByRole('heading', { name: 'Practice App' })).toBeVisible();
  });

  test('the shop link opens the shop page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Shop' }).click();
    await expect(page).toHaveURL(/shop\.html$/);
    await expect(page).toHaveTitle('Shop');
  });
});
