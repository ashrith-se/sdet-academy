import { test, expect } from '@playwright/test';

// Runs after your tests. It checks that your suite cleaned up after the LAST test too.
test('after your tests ran, the shop has no orders left over', async ({ request }) => {
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(login.ok(), 'The hidden check could not sign in.').toBeTruthy();
  const { token } = await login.json();
  const history = await request.get('/api/orders', { headers: { authorization: 'Bearer ' + token } });
  const { orders } = await history.json();
  expect(orders, 'Your tests left ' + orders.length + ' order(s) behind. Test 4 has no clean-up line, so only a test.afterEach hook can remove its order.').toHaveLength(0);
});
