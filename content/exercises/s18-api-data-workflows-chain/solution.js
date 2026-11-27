import { test, expect } from '@playwright/test';

test('a ticket goes through create, read, patch, put and delete', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  // Create. The id comes from the answer. Later steps use it.
  const created = await request.post('/api/v1/tickets', { data: { title: 'Chain test ticket', priority: 'high', tags: ['chain'] } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  // Read
  const read = await request.get(`/api/v1/tickets/${id}`);
  expect(read.status()).toBe(200);
  expect((await read.json()).title).toBe('Chain test ticket');

  // Patch: change only the status. The other fields must stay.
  const patched = await request.patch(`/api/v1/tickets/${id}`, { data: { status: 'in_progress' } });
  expect(patched.status()).toBe(200);
  const afterPatch = await patched.json();
  expect(afterPatch.status).toBe('in_progress');
  expect(afterPatch.priority, 'PATCH must keep fields that were not sent').toBe('high');
  expect(afterPatch.tags).toEqual(['chain']);

  // Put: replace the whole ticket.
  const replaced = await request.put(`/api/v1/tickets/${id}`, {
    data: { title: 'Chain test ticket v2', status: 'closed', priority: 'low', tags: [] },
  });
  expect(replaced.status()).toBe(200);
  expect((await replaced.json()).title).toBe('Chain test ticket v2');

  // Delete: the answer has no body.
  const deleted = await request.delete(`/api/v1/tickets/${id}`);
  expect(deleted.status()).toBe(204);

  // 👉 YOUR TURN: the ticket is gone. Replace 0 with the status of a ticket that does not exist.
  const gone = await request.get(`/api/v1/tickets/${id}`);
  expect(gone.status()).toBe(404);
});
