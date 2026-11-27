import { test, expect } from '@playwright/test';

test('upload one file and see the size limit', async ({ page }) => {
  await page.goto('/lab-files.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const input = page.getByLabel('Choose one file');
  await input.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('a'.repeat(100)) });
  // 👉 YOUR TURN: write the text the page shows for this file.
  await expect(page.getByTestId('single-list')).toHaveText('notes.txt (TODO bytes)');
  await expect(page.getByTestId('single-error')).toHaveText('');

  // The limit is 20 KB. 20480 bytes is allowed. 20481 bytes is too big.
  await input.setInputFiles({ name: 'edge.txt', mimeType: 'text/plain', buffer: Buffer.from('a'.repeat(20480)) });
  await expect(page.getByTestId('single-list')).toHaveText('edge.txt (20480 bytes)');
  await input.setInputFiles({ name: 'too-big.txt', mimeType: 'text/plain', buffer: Buffer.from('a'.repeat(20481)) });
  await expect(page.getByTestId('single-error')).toHaveText('too-big.txt: file is too large. The limit is 20 KB.');
});
