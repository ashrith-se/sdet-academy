import { test, expect } from '@playwright/test';

test('signing in shows the status message', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Signed in' })).toHaveText('Signed in');
});

test('the product name is in the table', async ({ page }) => {
  await page.goto('/shop.html');
  await expect(page.getByRole('table').getByText('Locator Cookbook')).toBeVisible();
});
