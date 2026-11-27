import { test, expect } from '@playwright/test';

test('leap day, closed day, range and time slot', async ({ page }) => {
  await page.goto('/lab-dates.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Part 1: the single date picker.
  const picker = page.getByRole('group', { name: 'Date picker' });
  // 👉 YOUR TURN: write the steps from the instructions.
  await picker.getByLabel('Year').selectOption('2025');
  await expect(page.getByTestId('days-in-month')).toHaveText('Days in February 2025: 28');
  await picker.getByLabel('Year').selectOption('2024');
  await expect(page.getByTestId('days-in-month')).toHaveText('Days in February 2024: 29');
  await picker.getByRole('button', { name: '29 February 2024', exact: true }).click();
  await expect(page.getByTestId('picked-date')).toHaveText('Selected date: 2024-02-29');
  await expect(picker.getByRole('button', { name: '14 February 2024', exact: true })).toBeDisabled();

  // Part 2: the range picker (done for you).
  const range = page.getByRole('group', { name: 'Range picker' });
  await range.getByRole('button', { name: '10 March 2024', exact: true }).click();
  await expect(page.getByTestId('range-result')).toHaveText('Start: 2024-03-10 (choose an end day)');
  await range.getByRole('button', { name: '14 March 2024', exact: true }).click();
  await expect(page.getByTestId('range-result')).toHaveText('Range: 2024-03-10 to 2024-03-14 (5 days)');

  // Part 3: a time slot (done for you).
  await page.getByLabel('09:30').check();
  await expect(page.getByTestId('slot-result')).toHaveText('Slot: 09:30');
});
