import { test, expect } from '@playwright/test';

test('the report table appears', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const table = page.getByRole('table', { name: 'Sales table' });
  await expect(table).toBeVisible();
});
