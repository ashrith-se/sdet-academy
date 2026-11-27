import { test, expect, type Route } from '@playwright/test';

test('route.fetch lets you change a real answer', async ({ page }) => {
  await page.route('**/api/lab/net/products*', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    // 👉 YOUR TURN 1: give the first product the name 'Edited Notebook'.
    json.items[0].name = 'Edited Notebook';
    await route.fulfill({ response, json });
  });
  await page.goto('/net-products.html');
  await expect(page.getByTestId('product-item')).toHaveCount(4);
  await expect(page.getByTestId('product-item').first()).toHaveText('Edited Notebook - $5');
});

test('route.abort blocks analytics and the page still works', async ({ page }) => {
  // 👉 YOUR TURN 2: write the glob for the analytics call.
  await page.route('**/api/lab/net/analytics', (route) => route.abort());
  await page.goto('/net-profile.html');
  await expect(page.getByTestId('analytics-status')).toHaveText('Analytics was blocked. The page still works.');
  await expect(page.getByTestId('profile-name')).toHaveText('Sam Rivers');
});

test('page.unroute removes a mock', async ({ page }) => {
  const failProducts = (route: Route) => route.fulfill({ status: 500, json: { error: 'down' } });
  await page.route('**/api/lab/net/products*', failProducts);
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('Error 500: Could not load products.');

  // 👉 YOUR TURN 3: remove the mock. Give unroute the same handler.
  await page.unroute('**/api/lab/net/products*', failProducts);
  await page.getByTestId('retry-button').click();
  await expect(page.getByTestId('product-item')).toHaveCount(4);
});
