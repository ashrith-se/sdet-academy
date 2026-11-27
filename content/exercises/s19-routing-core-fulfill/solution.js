import { test, expect } from '@playwright/test';

test('a mocked product list replaces the real one', async ({ page, request }) => {
  const before = await (await request.get('/api/lab/net/hits')).json();

  // 👉 YOUR TURN: the real URL has a query like ?page=1&q= at the end. Make the pattern match it.
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({
      json: { items: [{ id: 99, name: 'Mock Pen', price: 3 }], page: 1, pages: 1, total: 1, q: '' },
    }),
  );

  await page.goto('/net-products.html');
  await expect(page.getByTestId('product-item')).toHaveText(['Mock Pen - $3']);

  // The mocked call never reached the server.
  const after = await (await request.get('/api/lab/net/hits')).json();
  expect(after.products ?? 0, 'The server should not have seen the products call.').toBe(before.products ?? 0);
});
