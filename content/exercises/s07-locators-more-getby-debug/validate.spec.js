import { test, expect } from '@playwright/test';
import { payButton } from './pay.js';

const html = "<h1>Checkout</h1>\n<button onclick=\"document.getElementById('r').textContent='Paid'\">Pay now</button>\n<button>Payment methods</button>\n<p id=\"r\">Waiting</p>";

test('payButton finds exactly the Pay now button', async ({ page }) => {
  await page.setContent(html);
  const n = await payButton(page).count();
  expect(n, 'payButton found ' + n + ' elements. getByText("Pay") is a substring match: it also matches "Payment methods". Use the full text and { exact: true }.').toBe(1);
  await expect(payButton(page), 'The locator should find the Pay now button.').toHaveText('Pay now');
});

test('clicking payButton changes the result to Paid', async ({ page }) => {
  await page.setContent(html);
  await payButton(page).click({ timeout: 3000 });
  await expect(page.locator('#r'), 'After the click the page should say Paid.').toHaveText('Paid');
});
