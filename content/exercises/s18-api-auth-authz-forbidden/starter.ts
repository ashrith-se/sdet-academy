import { test, expect } from '@playwright/test';

test('a logged-in user may not read the admin ticket', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  const res = await request.get('/api/v1/tickets/2001');
  // 👉 YOUR TURN: the user is logged in but not allowed. Fix the status and the code.
  expect(res.status()).toBe(401);
  expect((await res.json()).code).toBe('UNAUTHORIZED');
});

test('a request with no login is refused', async ({ request }) => {
  await request.post('/__reset');
  const res = await request.get('/api/v1/tickets/1001');
  expect(res.status()).toBe(401);
  expect((await res.json()).code).toBe('UNAUTHORIZED');
  expect(res.headers()['www-authenticate']).toBe('Bearer');
});
