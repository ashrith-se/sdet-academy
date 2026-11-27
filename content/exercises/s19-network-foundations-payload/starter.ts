import { test, expect } from '@playwright/test';

test('the order request has the right method and body', async ({ page }) => {
  await page.goto('/net-checkout.html');
  await page.getByLabel('Your name').fill('Sam');
  await page.getByLabel('Product').selectOption('2');
  await page.getByLabel('Quantity').fill('2');

  // Start waiting BEFORE the click, so the request cannot be missed.
  const requestPromise = page.waitForRequest('**/api/lab/net/orders');
  await page.getByTestId('place-order').click();
  const request = await requestPromise;

  expect(request.method()).toBe('POST');
  // 👉 YOUR TURN: the test typed quantity 2. Fix the expected body.
  expect(request.postDataJSON()).toEqual({ name: 'Sam', productId: 2, quantity: 1 });
});
