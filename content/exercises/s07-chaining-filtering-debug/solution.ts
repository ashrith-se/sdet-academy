import { test, expect } from '@playwright/test';

test('add Flaky Test Plush to the cart', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByText('Signed in')).toBeVisible();

  await page.getByRole('row', { name: 'Flaky Test Plush' }).getByRole('button', { name: 'Add' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByRole('list', { name: 'Cart items' })).toContainText('Flaky Test Plush x1');
});
