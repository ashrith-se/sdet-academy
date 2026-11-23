import type { Page } from '@playwright/test';
// Chooses Canada in the Country list on the sign-up page.
export async function chooseCountry(page: Page) {
  await page.goto('/signup.html');
  const country = page.getByLabel('Country');
  // 👉 YOUR TURN: this line waits for an option that does not exist. Fix the word.
  await country.selectOption('canada');
}
