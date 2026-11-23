import { test, expect } from '@playwright/test';

test('the report page prints no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    // 👉 YOUR TURN: keep only messages whose type is 'error'.
    if (message.type() === 'warning') errors.push(message.text());
  });

  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  // Wait until the page has finished: the table, or the error message.
  await expect(
    page.getByRole('table', { name: 'Sales table' }).or(page.getByRole('alert').filter({ hasText: 'Could not load' })),
  ).toBeVisible();

  expect(errors, 'The page printed console errors').toEqual([]);
});
