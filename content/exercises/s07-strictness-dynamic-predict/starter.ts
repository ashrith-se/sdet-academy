import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: replace each 0 with your guess of how many elements the locator finds.
const predictions = {
  tables: 0, // page.getByRole('table')
  rows: 0, // page.getByRole('row')
  cookbookText: 0, // page.getByText('Locator Cookbook')
  addButtons: 0, // page.getByRole('button', { name: 'Add' })
  statusAreas: 0, // page.getByRole('status')
};

test('count what each locator matches', async ({ page }) => {
  await page.goto('/shop.html');
  await expect(page.getByTestId('result-count')).toHaveText('24 products found');

  // expect.soft lets the test continue after a wrong guess, so you see every wrong count at once.
  await expect.soft(page.getByRole('table')).toHaveCount(predictions.tables);
  await expect.soft(page.getByRole('row')).toHaveCount(predictions.rows);
  await expect.soft(page.getByText('Locator Cookbook')).toHaveCount(predictions.cookbookText);
  await expect.soft(page.getByRole('button', { name: 'Add' })).toHaveCount(predictions.addButtons);
  await expect.soft(page.getByRole('status')).toHaveCount(predictions.statusAreas);
});
