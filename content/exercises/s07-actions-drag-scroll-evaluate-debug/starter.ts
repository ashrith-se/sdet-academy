import type { Page } from '@playwright/test';
// Runs a small calculation inside the browser page.
export async function doubleInPage(page: Page, n: number) {
  await page.goto('/');
  // 👉 YOUR TURN: the page cannot see the variable n. Pass it in.
  return await page.evaluate(() => n * 2);
}
