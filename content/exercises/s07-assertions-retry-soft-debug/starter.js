import { test, expect } from '@playwright/test';

test('the report shows three regions', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const rows = page.getByRole('table', { name: 'Sales table' }).locator('tbody tr');
  // 👉 YOUR TURN: this line looks only once, right away. The report needs time.
  expect(await rows.count()).toBe(3);
});
