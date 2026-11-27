import { test, expect } from '@playwright/test';

test('the prompt gets the name Ada', async ({ page }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN: check the order of these two lines.
  page.once('dialog', (dialog) => dialog.accept('Ada'));
  await page.getByRole('button', { name: 'Ask my name' }).click();

  await expect(page.getByTestId('dialog-result')).toHaveText('Hello, Ada');
});
