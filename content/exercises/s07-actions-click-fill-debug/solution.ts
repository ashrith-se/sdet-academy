import type { Page } from '@playwright/test';
export async function sendMessage(page: Page, text: string) {
  await page.goto('/actions.html');
  const box = page.getByLabel('Type here');
  await box.fill(text);
  await box.press('Enter');
}
