import { test, expect } from '@playwright/test';

test('add one product from a card and one from a row', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByText('Signed in')).toBeVisible();

  const card = page.getByRole('list', { name: 'Product cards' }).getByRole('listitem').filter({ hasText: 'Mock Server Kit' });
  await card.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  const row = page.getByRole('row').filter({ hasText: 'Assertion Mug' });
  await row.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  const expectedTotal = '63.99';
  await expect(page.getByTestId('cart-total')).toHaveText(expectedTotal);
});
