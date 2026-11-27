import { test, expect } from '@playwright/test';

test('the specific mock wins over the broad block', async ({ page }) => {
  // 👉 YOUR TURN: both routes match the products call. Put them in the right order.
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({
      json: { items: [{ id: 99, name: 'Mock Pen', price: 3 }], page: 1, pages: 1, total: 1, q: '' },
    }),
  );
  await page.route('**/api/lab/net/**', (route) =>
    route.fulfill({ status: 500, json: { error: 'Blocked by the test' } }),
  );

  await page.goto('/net-products.html');
  await expect(page.getByTestId('product-item')).toHaveText(['Mock Pen - $3']);
});
