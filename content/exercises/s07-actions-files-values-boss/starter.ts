import type { Page } from '@playwright/test';
export async function uploadNotes(page: Page) {
  await page.goto('/actions.html');
  // 👉 YOUR TURN, job 1: put this file into the "Choose a file" box.
  const file = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') };
}

export async function downloadReport(page: Page) {
  // 👉 YOUR TURN, job 2: click the link "Download report" while we wait for the download.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    // add the click here
  ]);
  return download.suggestedFilename();
}
