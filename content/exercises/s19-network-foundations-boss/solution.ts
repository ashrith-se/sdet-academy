import { test, expect } from '@playwright/test';

test('HTTP failure: the server answers with an error status', async ({ page }) => {
  const statuses: number[] = [];
  page.on('response', (response) => {
    if (response.url().includes('/api/lab/net/products')) statuses.push(response.status());
  });

  await page.goto('/net-products.html?simulate=500');
  await expect(page.getByRole('alert')).toHaveText('Error 500: Could not load products.');
  // 👉 YOUR TURN 1: which status did the response event see?
  expect(statuses).toEqual([500]);
});

test('network failure: the request fails and no answer arrives', async ({ page }) => {
  const failedUrls: string[] = [];
  const statuses: number[] = [];
  page.on('requestfailed', (request) => failedUrls.push(request.url()));
  page.on('response', (response) => {
    if (response.url().includes('/api/lab/net/products')) statuses.push(response.status());
  });
  await page.route('**/api/lab/net/products*', (route) => route.abort());

  await page.goto('/net-products.html');
  // 👉 YOUR TURN 2: the text of the error banner.
  await expect(page.getByRole('alert')).toHaveText('Could not reach the server. Try again.');
  // 👉 YOUR TURN 3: how many requests failed?
  expect(failedUrls.length).toBe(1);
  expect(statuses, 'A network failure has no response, so no status.').toEqual([]);
});
