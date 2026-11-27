import { test, expect } from '@playwright/test';

test('Cancel keeps the file and OK deletes it', async ({ page }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Round 1: answer Cancel.
  let message = '';
  page.once('dialog', async (dialog) => {
    message = dialog.message();
    // 👉 YOUR TURN: press Cancel here.
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Delete report.txt' }).click();
  expect(message).toBe('Delete report.txt?');
  await expect(page.getByTestId('dialog-result')).toHaveText('Delete cancelled');
  await expect(page.getByTestId('file-state')).toHaveText('report.txt exists');

  // Round 2: answer OK.
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete report.txt' }).click();
  await expect(page.getByTestId('dialog-result')).toHaveText('Deleted report.txt');
  await expect(page.getByTestId('file-state')).toHaveText('report.txt deleted');
});
