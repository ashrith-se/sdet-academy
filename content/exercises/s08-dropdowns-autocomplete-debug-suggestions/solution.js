import { test, expect } from '@playwright/test';

test('typing ber lists Berlin, Bern and Bergen', async ({ page }) => {
  await page.goto('/lab-dropdowns.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByRole('combobox', { name: 'Search for a city' }).fill('ber');
  const options = page.getByRole('listbox', { name: 'City suggestions' }).getByRole('option');

  // 👉 YOUR TURN: this reads the count one time, before the answer has arrived.
  await expect(options).toHaveCount(3);
  await expect(options).toHaveText(['Berlin', 'Bern', 'Bergen']);
});
