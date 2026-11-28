import { test, expect } from '@playwright/test';

test('403: the page shows the general error', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({ status: 403, json: { error: 'Forbidden' } }),
  );
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('Error 403: Could not load products.');
});

test('404: the page shows the general error', async ({ page }) => {
  // 👉 YOUR TURN: this test fails after 5 seconds. The page shows the normal list.
  // The glob below does not match the address of the call. Find the real address and fix the glob.
  await page.route('**/api/products*', (route) =>
    route.fulfill({ status: 404, json: { error: 'Not found' } }),
  );
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('Error 404: Could not load products.');
  await expect(page.getByTestId('retry-button')).toBeVisible();
});

test('500: the page shows an error banner', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({ status: 500, json: { error: 'down' } }),
  );
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toBeVisible();
});
