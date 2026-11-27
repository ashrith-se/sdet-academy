import { test, expect } from '@playwright/test';

test('a good sign-up is created', async ({ request }) => {
  const res = await request.post('/api/signup', { data: { name: 'Sam Tester', email: 'sam@example.test', terms: true } });
  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body.name).toBe('Sam Tester');
  expect(body.plan, 'the default plan is free').toBe('free');
  expect(body.id).toMatch(/^SIGN-/);
});

test('a sign-up with empty fields is refused with one message per field', async ({ request }) => {
  const res = await request.post('/api/signup', { data: { name: '', email: 'nope', terms: false } });
  expect(res.status()).toBe(400);
  const { errors } = await res.json();
  expect(errors).toEqual({
    name: 'Name is required',
    email: 'Enter a valid email',
    terms: 'You must accept the terms',
  });
});

test('login works with the right password and fails with a wrong one', async ({ request }) => {
  const good = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(good.status()).toBe(200);
  expect((await good.json()).token).toBeTruthy();

  const bad = await request.post('/api/login', { data: { email: 'user@example.test', password: 'wrong-password' } });
  // 👉 YOUR TURN: replace 0 with the status code for a failed login.
  expect(bad.status()).toBe(401);
  expect(await bad.json()).toEqual({ error: 'Invalid email or password' });
});
