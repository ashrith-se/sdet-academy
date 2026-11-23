import { test, expect } from '@playwright/test';

test('add one product from a card and one from a row', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByText('Signed in')).toBeVisible();

  // 👉 YOUR TURN: replace the three TODO values.
  const card = page.getByRole('list', { name: 'Product cards' }).getByRole('listitem').filter({ hasText: 'TODO' });
  await card.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  const row = page.getByRole('row').filter({ hasText: 'TODO' });
  await row.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  const expectedTotal = 'TODO';
  await expect(page.getByTestId('cart-total')).toHaveText(expectedTotal);
});
