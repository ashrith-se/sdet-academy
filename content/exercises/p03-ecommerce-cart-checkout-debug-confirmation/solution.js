import { test, expect } from '@playwright/test';

// Failure scenario: a test that checks the order confirmation. It fails, and after you fix it, it is still too weak.
test.beforeEach(async ({ page }) => {
  await page.request.post('/__reset');
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await page.request.post('/api/cart', { data: { productId: 1, qty: 2 } });
  // The shop is slow today: it places the order after a short pause. This line keeps the problem the same on every run.
  await page.route('**/api/shop/checkout', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.continue();
  });
});

test('placing an order shows a confirmation with the right total', async ({ page }) => {
  await page.goto('/shop/checkout.html');
  await page.getByLabel('Full name').fill('Test Buyer');
  await page.getByLabel('Street address').fill('1 Test Street');
  await page.getByLabel('City').fill('Testville');
  await page.getByLabel('Postcode').fill('TE1 1ST');
  await page.getByLabel('Country').selectOption('GB');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page).toHaveURL(/\/shop\/confirmation\.html\?order=SHOP-/);
  // Two posters at 12.50 is 25.00. Shipping is 5.00. The total is 30.00.
  await expect(page.getByTestId('order-total')).toHaveText('$30.00');
});
