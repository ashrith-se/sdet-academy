import { test, expect, type Page } from '@playwright/test';

// A small helper (finished): ask the server for the flags and say if the answer arrived.
const canReachServer = (page: Page) =>
  page.evaluate(() => fetch('/api/flags').then(() => 'reachable', () => 'unreachable'));

test('the page cannot reach the server while the network is off', async ({ page, context }) => {
  await page.goto('/');

  // With the network on, the server answers.
  expect(await canReachServer(page)).toBe('reachable');

  // 👉 YOUR TURN: switch the network OFF. Change false to true.
  await context.setOffline(false);
  expect(await canReachServer(page), 'The network should be off now, so the request must fail.').toBe('unreachable');

  // Switch it back on and check again.
  await context.setOffline(false);
  expect(await canReachServer(page)).toBe('reachable');
});
