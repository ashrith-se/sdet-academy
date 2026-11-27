import { test, expect } from '@playwright/test';

test('Bold wraps the selected text in a b element', async ({ page }) => {
  await page.goto('/lab-rich-drag.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const editor = page.getByRole('textbox', { name: 'Note editor' });
  await editor.click();
  await page.keyboard.type('Hello world');
  await expect(page.getByTestId('char-count')).toHaveText('Characters: 11');

  // Select everything in the editor, then format it.
  await page.keyboard.press('Control+A');
  // 👉 YOUR TURN: this presses Italic. Change it to Bold.
  await page.getByRole('button', { name: 'Italic', exact: true }).click();

  // Check the result in the page, not only that a click happened.
  await expect(editor.locator('b')).toHaveText('Hello world');
  await page.getByRole('button', { name: 'Show HTML' }).click();
  await expect(page.getByTestId('html-output')).toContainText('<b>');
});
