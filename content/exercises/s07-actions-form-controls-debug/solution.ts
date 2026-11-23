import type { Page } from '@playwright/test';
export async function chooseCountry(page: Page) {
  await page.goto('/signup.html');
  const country = page.getByLabel('Country');
  await country.selectOption('Canada');
}
