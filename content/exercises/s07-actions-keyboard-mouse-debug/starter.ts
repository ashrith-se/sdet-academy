import type { Page } from '@playwright/test';
// Reads the tooltip of the Hover button, and also types a note in the box.
export async function readTip(page: Page): Promise<string> {
  await page.goto('/actions.html');
  await page.getByRole('button', { name: 'Hover over me' }).hover();
  // 👉 YOUR TURN: the tip is never found. Look at where the mouse is after each line.
  await page.getByLabel('Type here').click();
  await page.getByLabel('Type here').fill('moving on');
  return await page.getByRole('tooltip').innerText();
}
