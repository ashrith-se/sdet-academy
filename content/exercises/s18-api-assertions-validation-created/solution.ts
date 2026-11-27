import { test, expect } from '@playwright/test';

test('a created ticket has the right status, headers and fields', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  const res = await request.post('/api/v1/tickets', {
    data: { title: 'Check the contract', priority: 'high', tags: ['api'] },
  });

  // 👉 YOUR TURN: replace 0 with the status code for "created".
  expect(res.status()).toBe(201);

  const ticket = await res.json();
  // The Location header holds the address of the new ticket. The id comes from the answer.
  expect(res.headers()['location']).toBe(`/api/v1/tickets/${ticket.id}`);
  expect(res.headers()['content-type']).toContain('application/json');

  // The whole body. expect.any(Number) accepts any number. The other values must match exactly.
  expect(ticket).toEqual({
    id: expect.any(Number),
    title: 'Check the contract',
    status: 'open',
    priority: 'high',
    ownerEmail: 'user@example.test',
    createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.*Z$/),
    tags: ['api'],
  });
});
