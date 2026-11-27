import { test, expect } from '@playwright/test';

test('Retry loads the list after a first failure', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/lab/net/products*', (route) => {
    calls++;
    // 👉 YOUR TURN: this fails on every call. Only the first call should fail.
    if (calls === 1) {
      return route.fulfill({ status: 500, json: { error: 'down' } });
    }
    return route.fulfill({
      json: { items: [{ id: 1, name: 'Blue Notebook', price: 5 }], page: 1, pages: 1, total: 1, q: '' },
    });
  });

  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('Error 500: Could not load products.');

  await page.getByTestId('retry-button').click();
  await expect(page.getByTestId('product-item')).toHaveCount(1);
  await expect(page.getByRole('alert')).toBeHidden();
});
