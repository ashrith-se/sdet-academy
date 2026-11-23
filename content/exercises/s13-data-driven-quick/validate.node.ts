import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './cases.ts';

const base = process.env.PRACTICE_URL ?? '';

// One test is created for every row. This is dynamic test generation.
for (const row of cases) {
  test(`signup case: ${row.title}`, async () => {
    const res = await fetch(`${base}/api/signup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: row.name, email: row.email, terms: row.terms }),
    });
    const actual = res.status === 201 ? 'accepted' : 'rejected';
    assert.equal(
      row.expected,
      actual,
      `Row "${row.title}": you wrote "${row.expected}" but the shop says "${actual}". Remember: name, email with @, and terms all needed.`,
    );
  });
}

test('the table has at least four rows', () => {
  assert.ok(cases.length >= 4, 'Keep all four rows in the table.');
});
