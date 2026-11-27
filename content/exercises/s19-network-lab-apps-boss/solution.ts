import { test, expect, type Page } from '@playwright/test';

async function fillForm(page: Page) {
  await page.goto('/net-checkout.html');
  await page.getByLabel('Your name').fill('Sam');
  await page.getByLabel('Product').selectOption('2');
  await page.getByLabel('Quantity').fill('2');
}

test('a double submit sends one request', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/lab/net/orders', async (route) => {
    requests++;
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.fulfill({ status: 201, json: { id: 'ORD-1', name: 'Sam', productId: 2, quantity: 2 } });
  });
  await fillForm(page);
  await page.getByTestId('place-order').click();
  await page.locator('form').evaluate((form) => (form as HTMLFormElement).requestSubmit());
  await expect(page.getByTestId('order-id')).toHaveText('ORD-1');
  // 👉 YOUR TURN 1: how many requests did the server get?
  expect(requests).toBe(1);
});

test('a 400 answer shows only the wrong field', async ({ page }) => {
  await page.route('**/api/lab/net/orders', (route) =>
    route.fulfill({ status: 400, json: { errors: { name: 'Name is required' } } }),
  );
  await fillForm(page);
  await page.getByTestId('place-order').click();
  await expect(page.getByTestId('error-name')).toHaveText('Name is required');
  // 👉 YOUR TURN 2: how many field errors show?
  await expect(page.locator('[data-testid^="error-"]')).toHaveCount(1);
});

test('a 500 answer shows the order failed banner', async ({ page }) => {
  await page.route('**/api/lab/net/orders', (route) => route.fulfill({ status: 500, json: { error: 'down' } }));
  await fillForm(page);
  await page.getByTestId('place-order').click();
  // 👉 YOUR TURN 3: the banner text.
  await expect(page.getByTestId('checkout-error')).toHaveText('Order failed. Please try again later.');
});
