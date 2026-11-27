import { test, expect } from '@playwright/test';

test('filtering by london shows the four people from London', async ({ page }) => {
  await page.goto('/lab-tables.html');
  const status = page.getByTestId('people-status');
  const rows = page.getByTestId('people-table').getByRole('row');
  await expect(status).toHaveText('Showing 5 of 25 people.');

  // Sort first. Check the DATA order, not only the arrow on the header.
  await page.getByRole('button', { name: 'Name', exact: true }).click();
  await expect(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
  await expect(rows.nth(1)).toContainText('Ada Lovelace');

  await page.getByLabel('Filter people').fill('london');

  // 👉 YOUR TURN: this reads the count one time, right after typing.
  const rowCount = await rows.count();
  expect(rowCount).toBe(5); // 1 header row + 4 people

  await expect(rows.filter({ hasText: 'Ada Lovelace' })).toHaveCount(1);
  await expect(rows.filter({ hasText: 'Joan Clarke' })).toHaveCount(1);
  await expect(page.getByTestId('page-info')).toHaveText('Page 1 of 1');

  // A filter with no match shows the empty state.
  await page.getByLabel('Filter people').fill('zzz');
  await expect(status).toHaveText('No people found.');
  await expect(page.getByTestId('empty-state')).toHaveText('No people match your filter.');
});
