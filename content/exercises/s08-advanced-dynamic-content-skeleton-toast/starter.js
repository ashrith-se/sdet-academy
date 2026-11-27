import { test, expect } from '@playwright/test';

test('the tip loads after its skeleton and the toast hides itself', async ({ page }) => {
  await page.goto('/lab-dynamic.html');

  // The skeleton: the loading text shows first.
  const tip = page.getByTestId('daily-tip');
  await expect(tip).toContainText('Loading tip...');

  // Wait for the real tip. No fixed sleep is needed: the check retries.
  // 👉 YOUR TURN: this reads the value once and does not wait. Use a waiting check instead.
  expect(await tip.getAttribute('aria-busy')).toBe('false');
  await expect(tip).toHaveText('Tip: write one check for each thing you want to prove.');

  // A toast shows, then hides after about 3 seconds.
  await page.getByRole('button', { name: 'Show message' }).click();
  const toast = page.getByTestId('toast');
  await expect(toast).toHaveText('Message sent.');
  await expect(toast).toBeHidden();
});
