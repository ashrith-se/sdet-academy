import { test, expect } from '@playwright/test';
import { sendMessage } from './send-message.js';

test('typing then pressing Enter sends the message', async ({ page }) => {
  await sendMessage(page, 'hello');
  await expect(page.getByTestId('key-msg'), 'The page should say "Sent: hello". Did you type the text BEFORE you pressed Enter?').toHaveText('Sent: hello');
});

test('it works for a different message too', async ({ page }) => {
  await sendMessage(page, 'Playwright rocks');
  await expect(page.getByTestId('key-msg'), 'Expected "Sent: Playwright rocks". The text must be in the box when Enter is pressed.').toHaveText('Sent: Playwright rocks');
});
