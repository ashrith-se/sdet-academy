import { test, expect } from '@playwright/test';

const predictions = {
  tables: 1,
  rows: 7,
  cookbookText: 2,
  addButtons: 12,
  statusAreas: 2,
};

test('count what each locator matches', async ({ page }) => {
  await page.goto('/shop.html');
  await expect(page.getByTestId('result-count')).toHaveText('24 products found');

  await expect.soft(page.getByRole('table')).toHaveCount(predictions.tables);
  await expect.soft(page.getByRole('row')).toHaveCount(predictions.rows);
  await expect.soft(page.getByText('Locator Cookbook')).toHaveCount(predictions.cookbookText);
  await expect.soft(page.getByRole('button', { name: 'Add' })).toHaveCount(predictions.addButtons);
  await expect.soft(page.getByRole('status')).toHaveCount(predictions.statusAreas);
});
