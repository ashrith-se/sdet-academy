import { test, expect } from '@playwright/test';

test('without the allow header the browser blocks the answer', async ({ page, request }) => {
  const before = await (await request.get('/api/lab/net/hits')).json();
  await page.goto('/net-cors.html');
  await page.getByTestId('cors-fetch').click();
  await expect(page.getByTestId('cors-result')).toHaveText('CORS blocked: the browser did not let the page read the data');

  // The server still got the request. Only the browser hid the answer.
  const after = await (await request.get('/api/lab/net/hits')).json();
  expect(after.cors ?? 0, 'The server should have seen the blocked call.').toBeGreaterThan(before.cors ?? 0);
});

test('with the allow header the page can read the answer', async ({ page }) => {
  await page.goto('/net-cors.html?allow=1');
  await page.getByTestId('cors-fetch').click();
  // 👉 YOUR TURN: write the text the page shows when CORS allows the read.
  await expect(page.getByTestId('cors-result')).toHaveText('CORS allowed: the page read the data: Hello across origins');
});
