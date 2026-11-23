import type { Page } from '@playwright/test';
export async function readTip(page: Page): Promise<string> {
  await page.goto('/actions.html');
  await page.getByRole('button', { name: 'Hover over me' }).hover();
  const tip = await page.getByRole('tooltip').innerText();
  await page.getByLabel('Type here').click();
  await page.getByLabel('Type here').fill('moving on');
  return tip;
}
