import { test, expect } from '@playwright/test';

test('native inputs take ISO text and the page reads it back', async ({ page }) => {
  await page.goto('/lab-dates.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByLabel('Birth date').fill('2024-02-29');
  await page.getByLabel('Billing month').fill('2024-02');
  // 👉 YOUR TURN: fill the Alarm time box with 07:45.
  await page.getByLabel('Alarm time').fill('07:45');

  await expect(page.getByLabel('Birth date')).toHaveValue('2024-02-29');
  await expect(page.getByTestId('native-result')).toHaveText('date=2024-02-29; month=2024-02; time=07:45; datetime=');
});
