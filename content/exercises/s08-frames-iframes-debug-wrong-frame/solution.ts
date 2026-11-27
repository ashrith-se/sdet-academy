import { test, expect } from '@playwright/test';

test('Send in Frame B only changes Frame B and the log', async ({ page }) => {
  await page.goto('/lab-frames.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const frameA = page.frameLocator('iframe[title="Frame A"]');
  const frameB = page.frameLocator('iframe[title="Frame B"]');

  // 👉 YOUR TURN: this button is not in the main page.
  await frameB.getByRole('button', { name: 'Send' }).click();

  await expect(frameB.getByTestId('send-result')).toHaveText('Sent from frame B');
  await expect(frameA.getByTestId('send-result')).toHaveText('');
  await expect(page.getByTestId('message-log')).toHaveText('Last message: sent from frame B');
});
