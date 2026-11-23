import { test, expect } from '@playwright/test';
import { uploadNotes, downloadReport } from './file-tasks.js';

test('the file is uploaded', async ({ page }) => {
  await uploadNotes(page);
  await expect(page.getByTestId('file-name'), 'The page should say "Chosen: notes.txt". Did you call setInputFiles on the Choose a file box?').toHaveText('Chosen: notes.txt');
});

test('the download is caught', async ({ page }) => {
  await page.setContent('<a href="data:text/csv;charset=utf-8,name%2Cqty%0Apen%2C2" download="report.csv">Download report</a>');
  const name = await downloadReport(page);
  expect(name, 'The downloaded file should be named report.csv. Click the link while waiting for the download event.').toBe('report.csv');
});
