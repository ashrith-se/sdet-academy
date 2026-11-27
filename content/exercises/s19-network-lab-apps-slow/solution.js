import { test, expect } from '@playwright/test';

test('a slow answer shows the spinner states', async ({ page }) => {
  await page.route('**/api/lab/net/products*', async (route) => {
    // 👉 YOUR TURN: wait longer than 2000 milliseconds before the answer.
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await route.fulfill({
      json: { items: [{ id: 1, name: 'Blue Notebook', price: 5 }], page: 1, pages: 1, total: 1, q: '' },
    });
  });

  await page.goto('/net-products.html');
  await expect(page.getByRole('status')).toHaveText('Loading...');
  await expect(page.getByRole('status')).toHaveText('Still loading...');
  await expect(page.getByTestId('product-item')).toHaveText(['Blue Notebook - $5']);
  await expect(page.getByRole('status')).toBeHidden();
});
