import { test, expect } from '@playwright/test';

test('select all then delete selected empties the page', async ({ page }) => {
  await page.goto('/lab-tables.html');
  const status = page.getByTestId('people-status');
  const rows = page.getByTestId('people-table').locator('tbody tr');
  await expect(status).toHaveText('Showing 5 of 25 people.');
  await expect(rows).toHaveCount(5);

  // 👉 YOUR TURN (boss): write 3 lines here.
  //   1. Check the box called "Select all rows".
  //   2. Expect the selected count to read "5 selected".
  //   3. Expect the checkbox "Select Linus Torvalds" (the last row) to be checked.

  await page.getByRole('button', { name: 'Delete selected' }).click();

  // Verify the data after the bulk action.
  await expect(status).toHaveText('Deleted 5 selected people.');
  await expect(rows).toHaveCount(0);
  await expect(page.getByTestId('empty-state')).toHaveText('No people match your filter.');

  // Reload brings the rows back from the server.
  await page.getByRole('button', { name: 'Reload rows' }).click();
  await expect(rows).toHaveCount(5);
});
