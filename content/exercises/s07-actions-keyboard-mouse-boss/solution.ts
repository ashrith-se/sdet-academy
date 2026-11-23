import type { Page } from '@playwright/test';
export async function tricks(page: Page) {
  const button = page.getByRole('button', { name: 'Select item' });

  await button.click({ modifiers: ['Shift'] });
  await page.mouse.click(150, 140);
}
