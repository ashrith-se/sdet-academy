import { test, expect } from '@playwright/test';

test('a file of the wrong type is refused', async ({ page }) => {
  await page.goto('/lab-files.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByLabel('Choose several files').setInputFiles({
    name: 'virus.exe',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from('x'.repeat(30)),
  });

  // 👉 YOUR TURN: the error text is not in the list of accepted files.
  await expect(page.getByTestId('multi-error')).toHaveText('virus.exe: file type not allowed. Use .txt, .csv or .png.');
  await expect(page.getByTestId('multi-list').getByRole('listitem')).toHaveCount(0);
});
