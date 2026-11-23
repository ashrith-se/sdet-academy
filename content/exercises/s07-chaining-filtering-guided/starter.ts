import { test, expect } from '@playwright/test';

test('add Locator Cookbook from its own row', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByText('Signed in')).toBeVisible();

  // 👉 YOUR TURN: find the row for "Locator Cookbook". Replace TODO.
  const row = page.getByRole('row', { name: 'TODO' });
  await row.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByRole('list', { name: 'Cart items' })).toContainText('Locator Cookbook x1');
});
