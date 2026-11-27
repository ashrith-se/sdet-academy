import { test, expect } from '@playwright/test';

test('mocked live events fill the list', async ({ page }) => {
  await page.route('**/api/lab/net/events*', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      // 👉 YOUR TURN 1: two events (hi, there) and then the done event.
      body: 'data: hi\n\ndata: there\n\nevent: done\ndata: x\n\n',
    }),
  );
  await page.goto('/net-realtime.html');
  await page.getByTestId('sse-start').click();
  await expect(page.getByTestId('sse-message')).toHaveText(['hi', 'there']);
  // 👉 YOUR TURN 2: the status text after the done event.
  await expect(page.getByTestId('sse-status')).toHaveText('Finished');
});

test('the real service worker answers the second click', async ({ page }) => {
  await page.goto('/net-sw.html');
  await expect(page.getByTestId('sw-status')).toHaveText('Service worker ready');

  await page.getByTestId('sw-fetch').click();
  await expect(page.getByTestId('sw-source')).toHaveText('Served from network');

  await page.getByTestId('sw-fetch').click();
  // 👉 YOUR TURN 3: the source text after the second click.
  await expect(page.getByTestId('sw-source')).toHaveText('Served from service worker');
  await expect(page.getByTestId('sw-message')).toHaveText('Hello from the network');
});
