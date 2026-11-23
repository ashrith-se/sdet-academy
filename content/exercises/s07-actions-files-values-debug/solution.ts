import type { Page } from '@playwright/test';
export async function readName(page: Page, name: string) {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill(name);
  return await page.getByLabel('Full name').inputValue();
}
