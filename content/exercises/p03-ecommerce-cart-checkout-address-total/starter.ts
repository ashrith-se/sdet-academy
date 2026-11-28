import { test, expect, type Page } from '@playwright/test';

// Project 3, milestone 4: checkout, address and order confirmation.
test.beforeEach(async ({ page }) => {
  await page.request.post('/__reset');
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  // Two Test Pyramid Posters at 12.50 each. The subtotal is 25.00.
  await page.request.post('/api/cart', { data: { productId: 1, qty: 2 } });
});

async function fillAddress(page: Page) {
  await page.getByLabel('Full name').fill('Test Buyer');
  await page.getByLabel('Street address').fill('1 Test Street');
  await page.getByLabel('City').fill('Testville');
  await page.getByLabel('Postcode').fill('TE1 1ST');
  await page.getByLabel('Country').selectOption('GB');
}

test('the summary adds shipping to the subtotal', async ({ page }) => {
  await page.goto('/shop/checkout.html');
  // Your own sum is the oracle. Shipping is 5.00 when the subtotal is under 50.00, and 0 from 50.00 up.
  const subtotal = 25;
  // 👉 YOUR TURN: replace the second 0 with the shipping fee for a subtotal under 50.
  const shipping = subtotal >= 50 ? 0 : 0;
  const total = subtotal + shipping;
  await expect(page.getByTestId('subtotal')).toHaveText('$' + subtotal.toFixed(2));
  await expect(page.getByTestId('shipping')).toHaveText('$' + shipping.toFixed(2));
  await expect(page.getByTestId('checkout-total')).toHaveText('$' + total.toFixed(2));
});

test('an empty address is refused and no order is made', async ({ page }) => {
  await page.goto('/shop/checkout.html');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByTestId('error-fullName')).toHaveText('Full name must be 2 to 60 characters long');
  await expect(page.getByTestId('error-country')).toHaveText('Choose a country');
  await expect(page).toHaveURL(/checkout\.html/);
});

test('a good address places the order and the confirmation matches the checkout', async ({ page }) => {
  await page.goto('/shop/checkout.html');
  await expect(page.getByTestId('checkout-total')).toHaveText('$30.00');
  const totalOnCheckout = (await page.getByTestId('checkout-total').textContent()) ?? '';
  await fillAddress(page);
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page).toHaveURL(/confirmation\.html\?order=SHOP-/);
  await expect(page.getByRole('heading', { name: 'Order confirmation' })).toBeVisible();
  await expect(page.getByTestId('order-status')).toHaveText('Confirmed');
  await expect(page.getByTestId('order-total')).toHaveText(totalOnCheckout);
});
