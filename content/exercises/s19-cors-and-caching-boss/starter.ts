import { test, expect } from '@playwright/test';

const statsText = (served: number, notModified: number) =>
  `Server sent the full body ${served} times and answered 304 Not Modified ${notModified} times`;

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

test('two normal clicks: the second comes from the browser cache', async ({ page }) => {
  await page.goto('/net-profile.html');
  await page.getByTestId('cache-button').click();
  await expect(page.getByTestId('cache-result')).toHaveText('Got: Hello from the cache lab (version 1)');
  await page.getByTestId('cache-button').click();
  await page.getByTestId('cache-stats-button').click();
  await expect(page.getByTestId('cache-stats')).toHaveText(statsText(1, 0));
});

test('two revalidating clicks: the second is a 304', async ({ page }) => {
  await page.goto('/net-profile.html');
  await page.getByTestId('cache-revalidate-button').click();
  await expect(page.getByTestId('cache-result')).toHaveText('Got: Hello from the cache lab (version 1)');
  await page.getByTestId('cache-revalidate-button').click();
  await expect(page.getByTestId('cache-result')).toHaveText('Got: Hello from the cache lab (version 1)');
  await page.getByTestId('cache-stats-button').click();
  // 👉 YOUR TURN 1: full bodies, then 304 answers.
  await expect(page.getByTestId('cache-stats')).toHaveText(statsText(0, 0));
});

test('a mocked answer never reaches the server', async ({ page }) => {
  await page.route('**/api/lab/net/cached', (route) =>
    route.fulfill({ json: { message: 'Mock cache', version: 9 } }),
  );
  await page.goto('/net-profile.html');
  await page.getByTestId('cache-button').click();
  await expect(page.getByTestId('cache-result')).toHaveText('Got: Mock cache (version 9)');
  await page.getByTestId('cache-stats-button').click();
  // 👉 YOUR TURN 2: full bodies, then 304 answers.
  await expect(page.getByTestId('cache-stats')).toHaveText(statsText(1, 1));
});
