import { test, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

// Four tests place an order in the practice shop. The shop keeps orders in memory.
// A call to POST /__reset puts the shop back to its start.
//
// Right now the clean-up is written at the end of test 1 and test 2 only.
// Test 3 is marked with test.fail(): it is a known bug, and its last line fails on purpose.
// So test 3 never reaches a clean-up line, and its order stays behind.

async function signIn(request: APIRequestContext) {
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const { token } = await login.json();
  return { authorization: 'Bearer ' + token };
}

async function placeOrder(request: APIRequestContext, headers: { authorization: string }) {
  await request.post('/api/cart', { headers, data: { productId: 1, qty: 1 } });
  const order = await request.post('/api/orders', { headers });
  expect(order.status(), 'The shop should accept the order.').toBe(201);
}

async function countOrders(request: APIRequestContext, headers: { authorization: string }) {
  const history = await request.get('/api/orders', { headers });
  const body = await history.json();
  return body.orders.length as number;
}

// 👉 YOUR TURN: add ONE test.afterEach hook here. It must send POST /__reset.
// Then you can delete the three inline reset lines in the tests below, or leave them.

test('test 1: an order appears in the history', async ({ request }) => {
  await request.post('/__reset'); // start from a clean shop, even if an earlier run left orders behind
  const headers = await signIn(request);
  expect(await countOrders(request, headers), 'The history should start empty.').toBe(0);
  await placeOrder(request, headers);
  expect(await countOrders(request, headers)).toBe(1);
  await request.post('/__reset');
});

test('test 2: the history starts empty again', async ({ request }) => {
  const headers = await signIn(request);
  expect(await countOrders(request, headers), 'Test 1 left an order behind.').toBe(0);
  await placeOrder(request, headers);
  await request.post('/__reset');
});

test('test 3: a known bug, expected to fail', async ({ request }) => {
  test.fail();
  const headers = await signIn(request);
  await placeOrder(request, headers);
  expect(await countOrders(request, headers), 'Known bug: this count is wrong on purpose.').toBe(99);
  await request.post('/__reset');
});

test('test 4: the history starts empty after a failed test', async ({ request }) => {
  const headers = await signIn(request);
  expect(await countOrders(request, headers), 'The failed test 3 left an order behind. The clean-up must not depend on a passing test.').toBe(0);
  await placeOrder(request, headers);
});
