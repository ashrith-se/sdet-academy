import { test, expect } from '@playwright/test';

test('the status filter returns only closed tickets', async ({ request }) => {
  // Fresh data. The request fixture keeps the login cookie for the next calls.
  await request.post('/__reset');
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(login.ok()).toBeTruthy();

  // 👉 YOUR TURN: replace TODO with the status we want to see.
  const res = await request.get('/api/v1/tickets', { params: { status: 'closed' } });
  expect(res.status()).toBe(200);

  const body = await res.json();
  expect(body.total, 'The user has exactly one closed ticket').toBe(1);
  expect(body.items.map((t : { status: string }) => t.status)).toEqual(['closed']);
});
