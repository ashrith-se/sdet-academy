import { test, expect } from '@playwright/test';

// Start the file with fresh data. This runs once before the two tests.
test.beforeAll(async ({ playwright }, testInfo) => {
  const api = await playwright.request.newContext({ baseURL: testInfo.project.use.baseURL });
  await api.post('/__reset');
  await api.dispose();
});

// Before each test: log in. The request keeps the login cookie for this test.
test.beforeEach(async ({ request }) => {
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
});

test.afterEach(async ({ request }) => {
  // 👉 YOUR TURN: remove the tickets this test created. The cleanup route is
  // POST /api/v1/test-support/reset-my-tickets
  await request.post('/api/v1/test-support/reset-my-tickets');
});

test('the first test creates the weekly report ticket', async ({ request }) => {
  const res = await request.post('/api/v1/tickets', { data: { title: 'Weekly report' } });
  expect(res.status()).toBe(201);
});

test('the second test creates the same ticket on its own', async ({ request }) => {
  const res = await request.post('/api/v1/tickets', { data: { title: 'Weekly report' } });
  expect(res.status()).toBe(201);
});
