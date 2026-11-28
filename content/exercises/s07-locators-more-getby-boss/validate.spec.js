import { test, expect } from '@playwright/test';
import { testIdAttribute, total, confirmation } from './order-page.js';

// A real playwright.config does the same with: use: { testIdAttribute: '...' }
test.use({ testIdAttribute });

const html = "<main>\n<p>ORDER #1234 confirmed</p>\n<p>Order # pending</p>\n<p>Total: <span data-qa=\"order-total\">$42.00</span></p>\n<span data-testid=\"decoy\">wrong</span>\n</main>";

test('getByTestId reads the attribute that the shop really uses', async ({ page }) => {
  await page.setContent(html);
  const n = await total(page).count();
  expect(n, 'total found ' + n + ' elements. getByTestId reads data-testid by default. This shop uses data-qa, so set testIdAttribute to "data-qa".').toBe(1);
  await expect(total(page), 'total should show the order total.').toHaveText('$42.00');
});

test('confirmation matches ORDER # plus digits and nothing else', async ({ page }) => {
  await page.setContent(html);
  const n = await confirmation(page).count();
  expect(n, 'confirmation found ' + n + ' elements. The text "Order # pending" must not match. Use a regular expression such as /order #\\d+/i. \\d+ means one or more digits, and i ignores capital letters.').toBe(1);
  await expect(confirmation(page), 'confirmation should find the confirmed order line.').toContainText('1234');
});
