import { test, expect } from '@playwright/test';
import { chooseCountry } from './choose-country.js';

test('Canada is chosen in the Country list', async ({ page }) => {
  await chooseCountry(page);
  await expect(page.getByLabel('Country'), 'The Country list should hold the value "ca" (Canada). selectOption needs the exact label "Canada" or the value "ca".').toHaveValue('ca');
});

test('the other controls were not touched', async ({ page }) => {
  await chooseCountry(page);
  await expect(page.getByRole('radio', { name: 'Free' }), 'The Free plan should still be chosen. Only the country should change.').toBeChecked();
  await expect(page.getByLabel('I accept the terms')).not.toBeChecked();
});
