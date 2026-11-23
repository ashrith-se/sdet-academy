import { test as base, expect } from '@playwright/test';

type Options = { userEmail: string; userPassword: string };
type Fixtures = { me: { email: string; role: string } };

const test = base.extend<Options & Fixtures>({
  // Options: values a group of tests can change with test.use(...)
  userEmail: ['user@example.test', { option: true }],
  userPassword: ['Password123!', { option: true }],
  // A fixture that signs in with the options, and gives the test the user data.
  me: async ({ request, userEmail, userPassword }, use) => {
    await request.post('/api/login', { data: { email: userEmail, password: userPassword } });
    const res = await request.get('/api/me');
    await use((await res.json()) as { email: string; role: string });
  },
});

test.describe('a normal user', () => {
  test('is a user and cannot open the admin list', async ({ me, request }) => {
    expect(me.role).toBe('user');
    const res = await request.get('/api/admin/users');
    expect(res.status()).toBe(403);
  });
});

test.describe('an admin', () => {
  // 👉 YOUR TURN: sign in as the admin here. The admin is admin@example.test with the password Admin123!
  test('is an admin and can open the admin list', async ({ me, request }) => {
    expect(me.role).toBe('admin');
    const res = await request.get('/api/admin/users');
    expect(res.status()).toBe(200);
  });
});
