import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './signup-cases.js';

const base = process.env.PRACTICE_URL ?? '';

async function signup(row) {
  const res = await fetch(`${base}/api/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: row.name, email: row.email, terms: row.terms }),
  });
  return { status: res.status, body: await res.json() };
}

const reality = [];
for (const row of cases) {
  test(`row matches the shop: ${row.title}`, async () => {
    const result = await signup(row);
    reality.push({ row, result });
    const actual = result.status === 201 ? 'accepted' : 'rejected';
    assert.equal(row.expected, actual, `Row "${row.title}": you expect "${row.expected}" but the shop gives "${actual}".`);
  });
}

test('the table covers name, email and terms, and has accepted rows', async () => {
  const rejectedErrors = new Set();
  let accepted = 0;
  for (const row of cases) {
    const result = await signup(row);
    if (result.status === 201) accepted += 1;
    else if (Object.keys(result.body.errors ?? {}).length === 1) {
      rejectedErrors.add(Object.keys(result.body.errors)[0]);
    }
  }
  assert.ok(accepted >= 2, 'Add at least two accepted rows: a normal one and the shortest valid email.');
  for (const field of ['name', 'email', 'terms']) {
    assert.ok(rejectedErrors.has(field), `No row breaks ONLY the ${field} rule. Add a rejected row where just the ${field} is wrong.`);
  }
});

test('the table has no copied rows and stays small', () => {
  const keys = cases.map((c) => JSON.stringify([c.name, c.email, c.terms]));
  assert.equal(new Set(keys).size, keys.length, 'Two rows have the same input. Remove the copy.');
  assert.ok(cases.length <= 12, 'Keep the table small. More rows are not better rows.');
});
