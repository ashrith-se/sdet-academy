import { test, expect } from '@playwright/test';

test('429: the page tells the user how long to wait', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({ status: 429, headers: { 'retry-after': '9' }, json: { error: 'slow down' } }),
  );
  await page.goto('/net-products.html');
  // 👉 YOUR TURN 1: the banner text.
  await expect(page.getByRole('alert')).toHaveText('Too many requests, try again in 9 seconds');
});

test('bad data: the page does not freeze', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    // 👉 YOUR TURN 2: a body that is not valid JSON.
    route.fulfill({ status: 200, contentType: 'application/json', body: '{' }),
  );
  await page.goto('/net-products.html');
  // 👉 YOUR TURN 3: the banner text.
  await expect(page.getByRole('alert')).toHaveText('Something went wrong with the data');
});

test('offline: the page says that the user is offline', async ({ page, context }) => {
  await page.goto('/net-products.html');
  await expect(page.getByTestId('product-item')).toHaveCount(4);

  // 👉 YOUR TURN 4: switch the browser offline. Use true or false.
  await context.setOffline(true);
  await page.getByTestId('search-button').click();
  await expect(page.getByRole('alert')).toHaveText('You are offline');
});
