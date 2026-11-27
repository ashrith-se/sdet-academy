import { test, expect, type Page } from '@playwright/test';

// Opens the popup, pays in its iframe with the test card, and waits for the popup to close.
async function payInPopup(page: Page) {
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open payment window' }).click();
  const popup = await popupPromise;
  const card = popup.frameLocator('iframe[title="Card form"]');
  await card.getByLabel('Card number').fill('4242 4242 4242 4242');
  await card.getByRole('button', { name: 'Pay now' }).click();
  await expect.poll(() => popup.isClosed()).toBe(true);
}

test('each browser context has its own payment session', async ({ page, browser }) => {
  // Context 1 (the default one from the test).
  await page.goto('/lab-workflow.html');
  await payInPopup(page);
  await expect(page.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');

  // Context 2 has its own cookies, so it must start with no payment.
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto('/lab-workflow.html');
  await expect(otherPage.getByTestId('payment-status')).toHaveText('No payment yet.');
  await payInPopup(otherPage);
  await expect(otherPage.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
  await other.close();

  // Context 1 is not changed by what happened in context 2.
  await page.reload();
  await expect(page.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
});
