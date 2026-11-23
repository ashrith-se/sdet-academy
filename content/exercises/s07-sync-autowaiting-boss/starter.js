import { test, expect } from '@playwright/test';

test('the report loads from start to end', async ({ page }) => {
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  const spinner = page.getByRole('progressbar');

  // 👉 YOUR TURN: three checks, no pauses.
  // 1) the spinner is visible
  // 2) the spinner is hidden
  // 3) the cell "North" is visible
});
