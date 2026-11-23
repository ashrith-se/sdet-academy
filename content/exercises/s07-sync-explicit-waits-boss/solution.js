import { test, expect } from '@playwright/test';

test('the report request succeeds', async ({ page }) => {
  await page.goto('/report.html');

  const [response] = await Promise.all([
    page.waitForResponse('**/api/report*'),
    page.getByRole('button', { name: 'Load report' }).click(),
  ]);
  expect(response.status()).toBe(200);
  await expect(page.getByRole('table', { name: 'Sales table' })).toBeVisible();
});
