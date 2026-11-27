import { test, expect } from '@playwright/test';

test('an empty list shows the empty state', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({
      // 👉 YOUR TURN: this list has one item. Make it empty.
      json: { items: [{ id: 1, name: 'Blue Notebook', price: 5 }], page: 1, pages: 1, total: 0, q: '' },
    }),
  );

  await page.goto('/net-products.html');
  await expect(page.getByTestId('empty-state')).toBeVisible();
  await expect(page.getByTestId('empty-state')).toHaveText('No products found');
  await expect(page.getByTestId('product-item')).toHaveCount(0);
});
