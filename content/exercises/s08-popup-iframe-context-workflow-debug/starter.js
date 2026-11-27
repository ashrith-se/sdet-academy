import { test, expect } from '@playwright/test';

test('a declined card keeps the popup open and a good card closes it', async ({ page }) => {
  await page.goto('/lab-workflow.html');
  const status = page.getByTestId('payment-status');

  await page.getByRole('button', { name: 'Open payment window' }).click();
  await expect(status).toHaveText('Waiting for payment...');
  // 👉 YOUR TURN: the popup is already open here. Start waiting before the click instead.
  const popup = await page.waitForEvent('popup', { timeout: 3000 });

  await expect(popup.getByRole('heading', { name: 'Payment window' })).toBeVisible();
  const card = popup.frameLocator('iframe[title="Card form"]');

  // A wrong card is declined. The popup stays open and the main page keeps waiting.
  await card.getByLabel('Card number').fill('1111 1111 1111 1111');
  await card.getByRole('button', { name: 'Pay now' }).click();
  await expect(card.getByRole('alert')).toHaveText('The card was declined. Use the test card 4242 4242 4242 4242.');
  expect(popup.isClosed()).toBe(false);
  await expect(status).toHaveText('Waiting for payment...');

  // The test card works.
  await card.getByLabel('Card number').fill('4242 4242 4242 4242');
  await card.getByRole('button', { name: 'Pay now' }).click();
  await expect.poll(() => popup.isClosed()).toBe(true);
  await expect(status).toHaveText('Payment confirmed: ORD-1001');
});
