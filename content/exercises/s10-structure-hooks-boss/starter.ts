import { test, expect } from '@playwright/test';

test.describe('shop cart', () => {
  test.beforeEach(async ({ page }) => {
    // 👉 YOUR TURN: open /shop.html, then click the button named 'Sign in as demo user'.
    await expect(page.getByText('Signed in')).toBeVisible();
  });

  test('adding one product shows 1 in the cart', async ({ page }) => {
    await page.getByTestId('row-5').getByRole('button', { name: 'Add Assertion Mug to cart' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('adding two products shows 2 in the cart', async ({ page }) => {
    await page.getByTestId('row-5').getByRole('button', { name: 'Add Assertion Mug to cart' }).click();
    await page.getByTestId('row-1').getByRole('button', { name: 'Add Test Pyramid Poster to cart' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('2');
  });

  test('the cart total adds up', async ({ page }) => {
    await page.getByTestId('row-5').getByRole('button', { name: 'Add Assertion Mug to cart' }).click();
    await page.getByTestId('row-1').getByRole('button', { name: 'Add Test Pyramid Poster to cart' }).click();
    await expect(page.getByTestId('cart-total')).toHaveText('22.49');
  });
});
