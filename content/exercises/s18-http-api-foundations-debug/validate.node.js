import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTicket } from './create.js';

const base = process.env.PRACTICE_URL;

async function token() {
  const res = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  return (await res.json()).token;
}

test('a new ticket is created with status 201', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await createTicket(base, await token(), 'Printer is on fire');
  assert.equal(r.status, 201, `Expected status 201 (created) but got ${r.status}. Status 415 means the server cannot read the body. Does the request say the body is JSON?`);
  assert.equal(r.body.title, 'Printer is on fire', 'The answer should hold the ticket with the title you sent.');
});

test('the Location header points to the new ticket', async () => {
  const r = await createTicket(base, await token(), 'Second ticket here');
  assert.equal(r.status, 201, `Expected status 201 but got ${r.status}.`);
  assert.equal(r.location, `/api/v1/tickets/${r.body.id}`, 'The Location header should be the address of the new ticket: /api/v1/tickets/<id>.');
});
