// order-page.ts - this shop marks its test hooks with data-qa, not data-testid.
// The page has:
//   <p>ORDER #1234 confirmed</p>      <- the line you want
//   <p>Order # pending</p>            <- a look-alike you do NOT want
//   <span data-qa="order-total">$42.00</span>
import type { Page, Locator } from '@playwright/test';

// The name of the attribute that getByTestId reads.
export const testIdAttribute = 'data-qa';

export function total(page: Page): Locator {
  return page.getByTestId('order-total');
}

export function confirmation(page: Page): Locator {
  return page.getByText(/order #\d+/i);
}
