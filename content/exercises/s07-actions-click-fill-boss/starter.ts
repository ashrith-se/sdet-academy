import type { Page } from '@playwright/test';
export async function actionsTour(page: Page) {
  await page.goto('/actions.html');

  // Trick 1 (done): double-click twice. The counter should show 2.
  const dbl = page.getByRole('button', { name: 'Double-click me' });
  await dbl.dblclick();
  await dbl.dblclick();

  // 👉 YOUR TURN: trick 2 and trick 3.
  const right = page.getByRole('button', { name: 'Right-click me' });
  await right.click(); // this is a normal click. Make it a right-click.
  const box = page.getByLabel('Type here');
  // Trick 3: type 'I did it' in the box, then press Enter.
}
