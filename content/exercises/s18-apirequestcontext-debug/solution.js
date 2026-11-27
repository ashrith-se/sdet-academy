import { test, expect } from '@playwright/test';

test('creating a ticket answers with the new ticket', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  const res = await request.post('/api/v1/tickets', { data: { title: 'Write the tests', priority: 'high' } });
  expect(res.status()).toBe(201);

  // 👉 YOUR TURN: the next checks read this value. Something is missing on this line.
  const ticket = await res.json();
  expect(ticket.title).toBe('Write the tests');
  expect(ticket.priority).toBe('high');
  expect(res.headers()['location']).toBe(`/api/v1/tickets/${ticket.id}`);
});
