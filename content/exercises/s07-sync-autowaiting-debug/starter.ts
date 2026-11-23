import { test, expect } from '@playwright/test';

test('the report table appears', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const table = page.getByRole('table', { name: 'Sales table' });
  // 👉 YOUR TURN: a fixed pause is a guess. Remove it and use a check that waits.
  await page.waitForTimeout(500);
  expect(await table.isVisible()).toBe(true);
});
