import { test, expect } from '@playwright/test';

test('paying in the popup confirms the order on the main page', async ({ page }) => {
  await page.goto('/lab-workflow.html');
  const status = page.getByTestId('payment-status');
  await expect(status).toHaveText('No payment yet.');

  // Start waiting for the popup BEFORE the click that opens it.
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open payment window' }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole('heading', { name: 'Payment window' })).toBeVisible();
  await expect(status).toHaveText('Waiting for payment...');

  // The card form is inside an iframe in the popup.
  const card = popup.frameLocator('iframe[title="Card form"]');
  await card.getByLabel('Card number').fill('4242 4242 4242 4242');
  await card.getByRole('button', { name: 'Pay now' }).click();

  // The popup closes by itself. Poll until it is closed.
  await expect.poll(() => popup.isClosed()).toBe(true);
  await expect(status).toHaveText('Payment confirmed: ORD-1001');

  // The server remembers the payment for this browser context.
  await page.reload();
  await expect(page.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
});
