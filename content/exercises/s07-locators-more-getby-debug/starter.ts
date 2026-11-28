// pay.ts - a helper that finds the Pay button on the checkout page.
// The page has two buttons: "Pay now" and "Payment methods".
import type { Page, Locator } from '@playwright/test';

export function payButton(page: Page): Locator {
  // 👉 YOUR TURN: this locator matches BOTH buttons, so a click fails. Make it match only "Pay now".
  return page.getByText('Pay');
}
