import { test, expect } from '@playwright/test';

test('the report table appears after Load report', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  await expect(page.getByRole('table', { name: 'Sales table' })).toBeVisible({ timeout: 3000 });
  await expect(page.getByRole('row')).toHaveCount(4);
});
