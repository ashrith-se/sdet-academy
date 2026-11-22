import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rows } from './expected.js';

const reference = (t) => (t <= 0 ? 'rejected' : t >= 50 ? 0 : 4.99);
const why = {
  0: 'The total must be MORE than $0, so exactly 0 is rejected.',
  0.01: 'The smallest valid total (just above 0) is a small order: flat fee 4.99.',
  49.99: '49.99 is below 50, so it still pays the flat fee 4.99.',
  50: '"$50 or more" includes 50 itself, so shipping is free (0).',
  50.01: 'Above 50 is free shipping (0).',
  120: 'Well above 50: free shipping (0).',
};
for (const total of [0, 0.01, 49.99, 50, 50.01, 120]) {
  test('total ' + total + ' has the right expected result', () => {
    const row = rows.find((r) => r.total === total);
    assert.ok(row, 'There must be a row for total ' + total + '. Do not delete rows.');
    assert.equal(row.expected, reference(total), 'For a total of ' + total + ' you wrote ' + JSON.stringify(row.expected) + '. ' + why[total]);
  });
}
