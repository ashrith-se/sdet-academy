import { test, expect } from '@playwright/test';
import { readTip } from './read-tip.js';

test('the tooltip text is read while the mouse is on the button', async ({ page }) => {
  const tip = await readTip(page);
  expect(tip, 'The tooltip hides when the mouse leaves the button. Read it BEFORE you click the box.').toBe('Secret tip: use getByRole');
});

test('the note is typed in the box as well', async ({ page }) => {
  await readTip(page);
  await expect(page.getByLabel('Type here'), 'The helper must still type "moving on" in the box.').toHaveValue('moving on');
});
