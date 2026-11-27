import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('download two files and drop two files', async ({ page }) => {
  await page.goto('/lab-files.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Part 1: the CSV link.
  // 👉 YOUR TURN: write the steps from the instructions.
  const reportPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download report (CSV)' }).click();
  const report = await reportPromise;
  expect(report.suggestedFilename()).toBe('report.csv');
  const content = readFileSync(await report.path(), 'utf8');
  expect(content).toBe('id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n');
  await expect(page.getByTestId('download-result')).toHaveText('Download started: report.csv');

  // Part 2: the notes button (done for you).
  const notesPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Create and download notes' }).click();
  const notes = await notesPromise;
  expect(notes.suggestedFilename()).toBe('notes.txt');
  expect(readFileSync(await notes.path(), 'utf8')).toBe('Notes from the practice app\nLine two\n');
  await expect(page.getByTestId('download-result')).toHaveText('Download started: notes.txt');

  // Part 3: drag and drop (done for you).
  const dataTransfer = await page.evaluateHandle(() => {
    const t = new DataTransfer();
    t.items.add(new File(['x'], 'dropped.txt', { type: 'text/plain' }));
    t.items.add(new File(['y'], 'second.csv', { type: 'text/csv' }));
    return t;
  });
  await page.getByTestId('drop-zone').dispatchEvent('dragover', { dataTransfer });
  await page.getByTestId('drop-zone').dispatchEvent('drop', { dataTransfer });
  await expect(page.getByTestId('drop-result')).toHaveText('Dropped: dropped.txt, second.csv');
});
