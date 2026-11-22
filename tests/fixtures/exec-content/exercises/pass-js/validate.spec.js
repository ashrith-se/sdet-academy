import { test, expect } from '@playwright/test';
test('hidden validation: server still ok', async ({ request }) => {
  const r = await request.get('/health');
  expect(r.status()).toBe(200);
});
