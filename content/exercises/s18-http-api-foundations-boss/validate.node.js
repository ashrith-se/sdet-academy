import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictions } from './predict.js';

const base = process.env.PRACTICE_URL;
const guess = predictions();

async function realStatuses() {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  const auth = { authorization: `Bearer ${(await login.json()).token}` };
  const get = async (path, headers = auth) => (await fetch(`${base}/api/v1${path}`, { headers })).status;
  const created = await fetch(`${base}/api/v1/tickets`, {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Predict me please' }),
  });
  return {
    noToken: await get('/tickets', {}),
    ownTicket: await get('/tickets/1001'),
    otherUsersTicket: await get('/tickets/2001'),
    missingTicket: await get('/tickets/9999'),
    createdTicket: created.status,
  };
}

test('your guesses use the right status codes from the contract', () => {
  assert.deepEqual(guess, { noToken: 401, ownTicket: 200, otherUsersTicket: 403, missingTicket: 404, createdTicket: 201 },
    'One or more guesses are wrong. No token is 401, own ticket 200, admin ticket 403, missing ticket 404, created 201.');
});

test('the real server answers exactly what you predicted', async () => {
  const real = await realStatuses();
  assert.equal(real.noToken, guess.noToken, `With no token the server answered ${real.noToken}. You predicted ${guess.noToken}.`);
  assert.equal(real.ownTicket, guess.ownTicket, `Reading your own ticket: the server answered ${real.ownTicket}. You predicted ${guess.ownTicket}.`);
  assert.equal(real.otherUsersTicket, guess.otherUsersTicket, `Reading the admin ticket: the server answered ${real.otherUsersTicket}. You predicted ${guess.otherUsersTicket}.`);
  assert.equal(real.missingTicket, guess.missingTicket, `Reading a missing ticket: the server answered ${real.missingTicket}. You predicted ${guess.missingTicket}.`);
  assert.equal(real.createdTicket, guess.createdTicket, `Creating a ticket: the server answered ${real.createdTicket}. You predicted ${guess.createdTicket}.`);
});
