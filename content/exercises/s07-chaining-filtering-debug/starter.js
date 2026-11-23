import { test, expect } from '@playwright/test';

test('add Flaky Test Plush to the cart', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByText('Signed in')).toBeVisible();

  // 👉 YOUR TURN: the position below picks the wrong product. Use the row of "Flaky Test Plush" instead.
  await page.getByRole('button', { name: 'Add' }).nth(1).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByRole('list', { name: 'Cart items' })).toContainText('Flaky Test Plush x1');
});
