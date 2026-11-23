import { test, expect } from '@playwright/test';

test('the report request succeeds', async ({ page }) => {
  await page.goto('/report.html');

  // 👉 YOUR TURN: wait for the reply while you click, then check the reply.
  await page.getByRole('button', { name: 'Load report' }).click();
  // 1) use Promise.all with page.waitForResponse('**/api/report*') and the click
  // 2) check that response.status() is 200
  // 3) check that the table "Sales table" is visible
});
