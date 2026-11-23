import type { Page } from '@playwright/test';
export async function tricks(page: Page) {
  const button = page.getByRole('button', { name: 'Select item' });

  // 👉 YOUR TURN: two tricks.
  // 1) Make this a Shift-click. A plain click is not enough.
  await button.click();
  // 2) Click the grey pad with the mouse at x=150, y=140 (page position).
}
