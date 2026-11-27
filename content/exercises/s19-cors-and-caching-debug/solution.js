import { test, expect } from '@playwright/test';

test('the page can read the answer when the server allows it', async ({ page }) => {
  // 👉 YOUR TURN: the server refuses this call. Fix the address.
  await page.goto('/net-cors.html?allow=1&preflight=1');
  await page.getByTestId('cors-fetch').click();
  await expect(page.getByTestId('cors-result')).toHaveText('CORS allowed: the page read the data: Hello across origins');
});
