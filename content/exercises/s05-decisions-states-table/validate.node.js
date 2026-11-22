import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rows } from './decisionTable.js';

const fee = (member, coupon, big) => (coupon ? 0 : member ? (big ? 0 : 2.99) : 4.99);
const label = (r) => 'member=' + r.member + ', coupon=' + r.coupon + ', big=' + r.big;

test('every row has the three yes/no conditions and a numeric fee', () => {
  const list = rows();
  assert.ok(Array.isArray(list), 'rows() must return an array.');
  for (const r of list) {
    assert.ok(typeof r.member === 'boolean' && typeof r.coupon === 'boolean' && typeof r.big === 'boolean', 'member, coupon and big must be true or false in every row.');
    assert.equal(typeof r.fee, 'number', 'fee must be a number in every row.');
  }
});

test('all 8 combinations are present, none missing, none repeated', () => {
  const list = rows();
  const seen = new Map();
  for (const r of list) seen.set(label(r), (seen.get(label(r)) ?? 0) + 1);
  for (const member of [true, false]) for (const coupon of [true, false]) for (const big of [true, false]) {
    const k = label({ member, coupon, big });
    assert.ok(seen.has(k), 'A combination is missing from your table: ' + k + '. A decision table is only useful if no row is forgotten.');
    assert.equal(seen.get(k), 1, 'The combination ' + k + ' appears more than once.');
  }
  assert.equal(list.length, 8, 'Three yes/no conditions give exactly 8 rows.');
});

test('every fee matches the requirement', () => {
  for (const r of rows()) {
    assert.equal(r.fee, fee(r.member, r.coupon, r.big), 'Wrong fee for ' + label(r) + ': you wrote ' + r.fee + '. Re-read the rules: which condition wins when a coupon is present?');
  }
});
