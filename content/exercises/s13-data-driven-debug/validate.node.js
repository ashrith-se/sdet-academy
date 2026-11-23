import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCases } from './build-cases.js';

const base = process.env.PRACTICE_URL ?? '';

test('three rows with three different emails', () => {
  const rows = buildCases();
  assert.equal(rows.length, 3, 'The loop should make three rows.');
  assert.deepEqual(
    rows.map((r) => r.email),
    ['a@example.test', 'b@example.test', 'not-an-email'],
    'Each row must keep its own email. All rows point to one shared object. Push a copy of the template.',
  );
});

test('the rows are separate objects', () => {
  const rows = buildCases();
  assert.notEqual(rows[0], rows[1], 'Row 1 and row 2 are the same object. Copy the template with { ...template }.');
});

test('the shop accepts the first two rows and refuses the last', async () => {
  const rows = buildCases();
  const statuses = [];
  for (const row of rows) {
    const res = await fetch(`${base}/api/signup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(row),
    });
    statuses.push(res.status);
  }
  assert.deepEqual(statuses, [201, 201, 400], 'Rows 1 and 2 are valid (201). Row 3 has a bad email (400).');
});
