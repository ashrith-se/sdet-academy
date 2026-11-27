import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: the real service worker answers before the mock. Add one line here to stop it.
test.use({ serviceWorkers: 'block' });

test('a mocked answer shows on every click', async ({ page }) => {
  await page.route('**/api/lab/net/sw-data', (route) =>
    route.fulfill({ json: { message: 'Mock data', servedBy: 'mock' } }),
  );
  await page.goto('/net-sw.html');
  // Give the service worker time to start. With a blocked worker there is no status to wait for.
  await page.waitForTimeout(1000);

  for (let click = 1; click <= 2; click++) {
    await page.getByTestId('sw-fetch').click();
    await expect(page.getByTestId('sw-message')).toHaveText('Mock data');
    await expect(page.getByTestId('sw-source')).toHaveText('Served from network');
  }
});
