import { test, expect } from '@playwright/test';

test('the report table appears after Load report', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  // 👉 YOUR TURN: 500 milliseconds is too short. Change it to 3000.
  await expect(page.getByRole('table', { name: 'Sales table' })).toBeVisible({ timeout: 500 });
  await expect(page.getByRole('row')).toHaveCount(4);
});
