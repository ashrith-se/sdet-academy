import { test, expect } from '@playwright/test';

test('the prompt gets the name Ada', async ({ page }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN: check the order of these two lines.
  await page.getByRole('button', { name: 'Ask my name' }).click();
  page.once('dialog', (dialog) => dialog.accept('Ada'));

  await expect(page.getByTestId('dialog-result')).toHaveText('Hello, Ada');
});
