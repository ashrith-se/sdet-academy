import { test, expect } from '@playwright/test';

test('the report shows three regions', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const rows = page.getByRole('table', { name: 'Sales table' }).locator('tbody tr');
  await expect(rows).toHaveCount(3);
});
