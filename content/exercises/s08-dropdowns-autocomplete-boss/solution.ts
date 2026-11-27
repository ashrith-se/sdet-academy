import { test, expect } from '@playwright/test';

test('plan a trip: search, linked lists and a custom list', async ({ page }) => {
  await page.goto('/lab-dropdowns.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Part 1: the search with suggestions.
  const search = page.getByRole('combobox', { name: 'Search for a city' });
  const options = page.getByRole('listbox', { name: 'City suggestions' }).getByRole('option');
  // 👉 YOUR TURN: write the steps from the instructions.
  await search.fill('ber');
  await expect(page.getByTestId('city-count')).toHaveText('3 suggestions');
  await expect(options).toHaveText(['Berlin', 'Bern', 'Bergen']);
  await page.getByRole('option', { name: 'Bern', exact: true }).click();
  await expect(page.getByTestId('city-result')).toHaveText('Selected city: Bern');
  await expect(search).toHaveValue('Bern');

  // Part 2: linked lists (done for you).
  const country = page.getByLabel('Country');
  const destination = page.getByLabel('Destination');
  await expect(destination).toBeDisabled();
  await country.selectOption('germany');
  await expect(destination).toBeEnabled();
  await destination.selectOption({ label: 'Munich' });
  await expect(page.getByTestId('cascade-result')).toHaveText('Trip to: Munich, Germany');
  await country.selectOption('canada');
  await expect(page.getByTestId('cascade-result')).toHaveText('No destination chosen');

  // Part 3: custom list (done for you).
  await page.getByRole('combobox', { name: 'Colour' }).click();
  await page.getByRole('option', { name: 'Green' }).click();
  await expect(page.getByTestId('colour-result')).toHaveText('Colour: Green (value: green)');
});
