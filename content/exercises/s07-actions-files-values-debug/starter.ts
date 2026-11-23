import type { Page } from '@playwright/test';
// Types a name in the sign-up form, then reads it back.
export async function readName(page: Page, name: string) {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill(name);
  // 👉 YOUR TURN: this returns null. Fix the last line.
  return await page.getByLabel('Full name').getAttribute('value');
}
