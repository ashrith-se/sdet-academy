import type { Page } from '@playwright/test';
export async function uploadNotes(page: Page) {
  await page.goto('/actions.html');
  const file = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') };
  await page.getByLabel('Choose a file').setInputFiles(file);
}

export async function downloadReport(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download report' }).click(),
  ]);
  return download.suggestedFilename();
}
