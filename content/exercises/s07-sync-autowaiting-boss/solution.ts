import { test, expect } from '@playwright/test';

test('the report loads from start to end', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const spinner = page.getByRole('progressbar');

  await expect(spinner).toBeVisible();
  await expect(spinner).toBeHidden();
  await expect(page.getByRole('cell', { name: 'North' })).toBeVisible();
});
