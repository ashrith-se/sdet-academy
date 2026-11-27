import { test, expect } from '@playwright/test';

test('page two of the list holds the third and fourth ticket', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  // 👉 YOUR TURN: this request asks for page 2, but it does not say how big a page is.
  const res = await request.get('/api/v1/tickets', { params: { page: 2, pageSize: 2 } });
  expect(res.status()).toBe(200);

  const body = await res.json();
  expect(body.items.map((t : { id: number }) => t.id)).toEqual([1003, 1004]);
  expect(body.page).toBe(2);
  expect(body.total, 'total counts all tickets, not only this page').toBe(6);
  expect(res.headers()['x-total-count']).toBe('6');
});
