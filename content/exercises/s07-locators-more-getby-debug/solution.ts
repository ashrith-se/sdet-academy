// pay.ts - a helper that finds the Pay button on the checkout page.
// The page has two buttons: "Pay now" and "Payment methods".
import type { Page, Locator } from '@playwright/test';

export function payButton(page: Page): Locator {
  return page.getByText('Pay now', { exact: true });
}
