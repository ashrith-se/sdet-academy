import { test, expect } from '@playwright/test';

async function freshUser(request : import('@playwright/test').APIRequestContext) {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
}

test('the same Idempotency-Key never creates a second ticket', async ({ request }) => {
  await freshUser(request);
  const send = () =>
    request.post('/api/v1/tickets', { headers: { 'Idempotency-Key': 'pay-42' }, data: { title: 'Pay the invoice' } });
  const first = await send();
  const second = await send();

  // 👉 YOUR TURN: replace each 0 in this file with a status code.
  expect(first.status()).toBe(201);
  expect(second.status()).toBe(200);
  expect(second.headers()['idempotent-replayed']).toBe('true');
  expect((await second.json()).id).toBe((await first.json()).id);

  const list = await request.get('/api/v1/tickets', { params: { q: 'Pay the invoice' } });
  expect((await list.json()).total, 'only one ticket may exist').toBe(1);
});

test('the same title twice without a key is refused', async ({ request }) => {
  await freshUser(request);
  const first = await request.post('/api/v1/tickets', { data: { title: 'Pay the invoice' } });
  expect(first.status()).toBe(201);
  const second = await request.post('/api/v1/tickets', { data: { title: 'Pay the invoice' } });
  expect(second.status()).toBe(409);
  expect((await second.json()).code).toBe('DUPLICATE_TITLE');
});

test('the sixth call to the limited route is refused', async ({ request }) => {
  await request.post('/api/v1/rate-limited/reset');
  const statuses : number[] = [];
  for (let i = 0; i < 6; i++) {
    statuses.push((await request.get('/api/v1/rate-limited')).status());
  }
  expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);

  const sixth = await request.get('/api/v1/rate-limited');
  expect(Number(sixth.headers()['retry-after'])).toBeGreaterThanOrEqual(1);
});
