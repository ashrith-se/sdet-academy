import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './crm-rerun.js';

const base = process.env.PRACTICE_URL;

async function totalNow() {
  const login = await fetch(`${base}/api/crm/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'viewer@example.test', password: 'Crm12345!' }),
  });
  const { token } = await login.json();
  const res = await fetch(`${base}/api/crm/customers`, { headers: { authorization: `Bearer ${token}` } });
  return (await res.json()).total;
}

test('the first run creates the customer', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await run(base);
  assert.equal(r.createStatus, 201, `The create answered ${r.createStatus}, not 201.`);
  assert.equal(r.totalInside, 36, `While the robot runs, the list should have 36 customers, not ${r.totalInside}.`);
});

test('the second and third run also create the customer', async () => {
  for (const n of [2, 3]) {
    const r = await run(base);
    assert.equal(r.createStatus, 201, `Run ${n} answered ${r.createStatus}, not 201. 409 means the first run left the customer behind. Clean up in the finally block.`);
    assert.equal(r.totalInside, 36, `Run ${n}: the list should have 36 customers, not ${r.totalInside}.`);
  }
});

test('the robot leaves the CRM as it found it', async () => {
  const total = await totalNow();
  assert.equal(total, 35, `After the runs the list has ${total} customers. The robot must leave 35, the seed number.`);
});
