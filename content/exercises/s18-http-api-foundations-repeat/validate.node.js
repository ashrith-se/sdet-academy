import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendTwice } from './repeat.js';

const base = process.env.PRACTICE_URL;

test('sending the replace request twice gives status 200 both times', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const statuses = await sendTwice(base);
  assert.deepEqual(statuses, [200, 200], `Expected [200, 200] but got [${statuses.join(', ')}]. A wrong method gives 404 or 405. Which method replaces a whole resource?`);
});

test('the ticket is the same after the second request', async () => {
  const login = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  const { token } = await login.json();
  const res = await fetch(`${base}/api/v1/tickets/1001`, { headers: { authorization: `Bearer ${token}` } });
  const ticket = await res.json();
  assert.equal(res.status, 200, 'The ticket should still exist and answer 200.');
  assert.equal(ticket.title, 'Cannot reset password', 'The title should be the same after the repeat. A repeat of an idempotent request changes nothing.');
  assert.equal(ticket.priority, 'high', 'The priority should still be high.');
});
