import { test, expect } from '@playwright/test';

test('Next asks the server for page 2', async ({ page }) => {
  await page.goto('/net-products.html');
  await expect(page.getByTestId('page-indicator')).toHaveText('Page 1 of 3');

  await page.getByTestId('next-button').click();
  // 👉 YOUR TURN: this wait starts after the click. The request is already gone.
  const request = await page.waitForRequest((r) => r.url().includes('/api/lab/net/products'), { timeout: 3000 });

  expect(new URL(request.url()).searchParams.get('page')).toBe('2');
  await expect(page.getByTestId('page-indicator')).toHaveText('Page 2 of 3');
});
