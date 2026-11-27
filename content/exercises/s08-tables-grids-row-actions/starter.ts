import { test, expect } from '@playwright/test';

test('deleting Grace Hopper removes her row and only her row', async ({ page }) => {
  await page.goto('/lab-tables.html');
  const status = page.getByTestId('people-status');
  await expect(status).toHaveText('Showing 5 of 25 people.');

  // Find each row by the text inside it.
  const grace = page.getByRole('row', { name: /Grace Hopper/ });
  const alan = page.getByRole('row', { name: /Alan Turing/ });
  await expect(grace).toBeVisible();

  // Press a button INSIDE Grace's row (not any Delete button on the page).
  // 👉 YOUR TURN: this presses Edit. Change 'Edit' to the button that deletes.
  await grace.getByRole('button', { name: 'Edit' }).click();

  // Check the data after the action: her row is gone, the next row is still there.
  await expect(grace).toHaveCount(0);
  await expect(alan).toBeVisible();
  await expect(status).toHaveText('Deleted Grace Hopper. 4 people on this page.');
});
