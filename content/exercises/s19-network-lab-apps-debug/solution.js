import { test, expect } from '@playwright/test';

test('the newest suggestions win over an old slow answer', async ({ page }) => {
  await page.route('**/api/lab/net/suggest*', async (route) => {
    const q = new URL(route.request().url()).searchParams.get('q');
    // 👉 YOUR TURN: only the answer for 'a' must be slow. Today nothing is slow.
    const slow = q === 'a';
    if (slow) await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.fulfill({ json: { q, suggestions: [slow ? 'Stale answer' : 'Fresh answer'] } });
  });

  await page.goto('/net-suggestions.html');
  const input = page.getByLabel('Search');
  await input.pressSequentially('a');
  await page.waitForTimeout(450); // let the request for 'a' leave the page
  await input.pressSequentially('b');

  // Wait long enough for the slow answer to arrive too.
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('suggest-item')).toHaveText(['Fresh answer']);
});
