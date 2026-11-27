import { test, expect } from '@playwright/test';

test('picking 1 February 2024 gives the right date and closed days stay closed', async ({ page }) => {
  await page.goto('/lab-dates.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const picker = page.getByRole('group', { name: 'Date picker' });
  // 👉 YOUR TURN: this name also matches 11 and 21 February 2024.
  await picker.getByRole('button', { name: '1 February 2024', exact: true }).click();

  await expect(page.getByTestId('picked-date')).toHaveText('Selected date: 2024-02-01');
  await expect(page.getByTestId('picked-long')).toHaveText('Long form: Thursday, 1 February 2024');
  await expect(picker.getByRole('button', { name: '14 February 2024', exact: true })).toBeDisabled();
});
