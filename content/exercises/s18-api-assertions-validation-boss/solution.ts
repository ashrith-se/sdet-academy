import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: replace each 0 with the status code the API answers for a title of that length.
const cases = [
  { name: 'empty title', length: 0, status: 422 },
  { name: 'title with 2 characters', length: 2, status: 422 },
  { name: 'title with 3 characters', length: 3, status: 201 },
  { name: 'title with 80 characters', length: 80, status: 201 },
  { name: 'title with 81 characters', length: 81, status: 422 },
];

for (const c of cases) {
  test(`${c.name} gives status ${c.status}`, async ({ request }) => {
    await request.post('/__reset');
    await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

    const res = await request.post('/api/v1/tickets', { data: { title: 'a'.repeat(c.length) } });
    expect(res.status()).toBe(c.status);

    const body = await res.json();
    if (c.status === 422) {
      // A rejected title must explain itself in the same shape every time.
      expect(body.error).toBe('Validation failed');
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(typeof body.fields.title).toBe('string');
    } else {
      expect(body.title.length).toBe(c.length);
    }
  });
}

test('a missing ticket has the standard error body', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const res = await request.get('/api/v1/tickets/9999');
  expect(res.status()).toBe(404);
  expect(await res.json()).toEqual({ error: 'Ticket not found', code: 'TICKET_NOT_FOUND' });
});
