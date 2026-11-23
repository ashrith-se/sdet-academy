import type { Page } from '@playwright/test';
export async function doubleInPage(page: Page, n: number) {
  await page.goto('/');
  return await page.evaluate((x) => x * 2, n);
}
