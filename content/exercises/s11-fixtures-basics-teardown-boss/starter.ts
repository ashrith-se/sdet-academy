import { test as base, expect } from '@playwright/test';

let usedToken = '';

const test = base.extend<{ session: string }>({
  // A signed-in session. It signs in before the test, and it must sign out after the test.
  session: async ({ request }, use) => {
    const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    const { token } = (await res.json()) as { token: string };
    usedToken = token;
    await use(token);
    // 👉 YOUR TURN (teardown): sign out. POST /api/logout with the same token in the Authorization header.
  },
});

test('the session works during the test', async ({ session, request }) => {
  const me = await request.get('/api/me', { headers: { Authorization: 'Bearer ' + session } });
  expect(me.status()).toBe(200);
});

test('the session was closed after the first test', async ({ request }) => {
  const me = await request.get('/api/me', { headers: { Authorization: 'Bearer ' + usedToken } });
  expect(me.status()).toBe(401);
});
