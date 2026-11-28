import { test, expect } from '@playwright/test';

// Runs after the learner suite. It proves that the suite cleaned up after itself.
test('after your suite ran, the shop has no orders left over', async ({ request }) => {
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(login.ok(), 'The hidden check could not log in.').toBeTruthy();
  const { token } = await login.json();
  const history = await request.get('/api/shop/orders', { headers: { authorization: `Bearer ${token}` } });
  const { orders } = await history.json();
  expect(orders, 'Your suite left ' + orders.length + ' order(s) behind. Add a clean-up step (POST /__reset) that runs after every test.').toHaveLength(0);
});
